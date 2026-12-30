-- Row Level Security, grants, the inquiry entry point and image storage.

-- True when the signed-in user holds the admin role. Lives in a schema the API
-- does not expose, and runs as its owner so policies can call it without
-- needing read access to user_roles.
create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role = 'admin'
  )
$$;
revoke all on function private.is_admin() from public;
grant usage on schema private to anon, authenticated;
grant execute on function private.is_admin() to authenticated;
grant execute on function private.is_web_url_or_null(text) to authenticated;

alter table public.user_roles    enable row level security;
alter table public.profiles      enable row level security;
alter table public.projects      enable row level security;
alter table public.services      enable row level security;
alter table public.inquiries     enable row level security;
alter table public.site_settings enable row level security;

-- Start from nothing, then grant exactly what each role needs.
revoke all on public.user_roles, public.profiles, public.projects,
              public.services, public.inquiries, public.site_settings
  from anon, authenticated;

grant select on public.profiles, public.projects, public.services, public.site_settings to anon, authenticated;
grant insert, update, delete on public.projects, public.services to authenticated;
grant insert, update on public.profiles, public.site_settings to authenticated;
grant select, delete on public.inquiries to authenticated;
grant update (status) on public.inquiries to authenticated;
grant select on public.user_roles to authenticated;

-- ------------------------------------------------------------ user_roles
create policy "Users read their own role" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

-- -------------------------------------------------------------- profiles
create policy "Anyone reads the public profile" on public.profiles
  for select to anon, authenticated using (true);
create policy "Admins create the profile" on public.profiles
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admins update the profile" on public.profiles
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- -------------------------------------------------------------- projects
create policy "Visitors read published projects" on public.projects
  for select to anon using (published);
create policy "Signed-in users read published, admins read all" on public.projects
  for select to authenticated using (published or (select private.is_admin()));
create policy "Admins create projects" on public.projects
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admins update projects" on public.projects
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete projects" on public.projects
  for delete to authenticated using ((select private.is_admin()));

-- -------------------------------------------------------------- services
create policy "Visitors read active services" on public.services
  for select to anon using (active);
create policy "Signed-in users read active, admins read all" on public.services
  for select to authenticated using (active or (select private.is_admin()));
create policy "Admins create services" on public.services
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admins update services" on public.services
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete services" on public.services
  for delete to authenticated using ((select private.is_admin()));

-- ------------------------------------------------------------- inquiries
-- No insert policy on purpose: visitors go through submit_inquiry() below.
create policy "Admins read inquiries" on public.inquiries
  for select to authenticated using ((select private.is_admin()));
create policy "Admins update inquiry status" on public.inquiries
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete inquiries" on public.inquiries
  for delete to authenticated using ((select private.is_admin()));

-- --------------------------------------------------------- site_settings
create policy "Visitors read public settings" on public.site_settings
  for select to anon using (is_public);
create policy "Signed-in users read public, admins read all" on public.site_settings
  for select to authenticated using (is_public or (select private.is_admin()));
create policy "Admins create settings" on public.site_settings
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admins update settings" on public.site_settings
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- ---------------------------------------------------- inquiry submission
-- Rate limiting keeps a salted hash of the caller's address, never the address.
create table private.rate_salt (salt text not null);
insert into private.rate_salt values (gen_random_uuid()::text || gen_random_uuid()::text);

create table private.inquiry_attempts (
  id         bigint generated always as identity primary key,
  ip_hash    text not null,
  email      text not null,
  created_at timestamptz not null default now()
);
create index inquiry_attempts_time_idx on private.inquiry_attempts (created_at);

-- Returns {"status": "saved" | "invalid" | "rate_limited" | "rejected"}.
-- It reports outcomes instead of raising, so counted attempts are not rolled back.
create or replace function public.submit_inquiry(
  p_full_name               text,
  p_whatsapp_number         text,
  p_email                   text,
  p_service_slug            text,
  p_project_description     text,
  p_company                 text default null,
  p_budget                  text default null,
  p_preferred_date          date default null,
  p_additional_requirements text default null,
  p_authorization_confirmed boolean default false,
  p_website                 text default null
) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_headers json := nullif(current_setting('request.headers', true), '')::json;
  v_ip      text;
  v_hash    text;
  v_email   text := lower(trim(p_email));
  v_phone   text := regexp_replace(coalesce(p_whatsapp_number, ''), '[^0-9]', '', 'g');
  v_service public.services%rowtype;
begin
  -- Hidden field that people never see; bots tend to fill it in.
  if coalesce(p_website, '') <> '' then
    return jsonb_build_object('status', 'rejected');
  end if;

  if char_length(trim(coalesce(p_full_name, ''))) not between 2 and 120
     or v_phone !~ '^[1-9][0-9]{7,14}$'
     or v_email is null or char_length(v_email) > 254
     or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
     or char_length(trim(coalesce(p_project_description, ''))) not between 20 and 1500
     or char_length(coalesce(p_company, '')) > 160
     or char_length(coalesce(p_budget, '')) > 120
     or char_length(coalesce(p_additional_requirements, '')) > 800
     or p_preferred_date < current_date - 1
  then
    return jsonb_build_object('status', 'invalid');
  end if;

  select * into v_service from public.services where slug = p_service_slug and active;
  if not found or (v_service.requires_authorization and not coalesce(p_authorization_confirmed, false)) then
    return jsonb_build_object('status', 'invalid');
  end if;

  v_ip := coalesce(v_headers ->> 'cf-connecting-ip',
                   trim(split_part(v_headers ->> 'x-forwarded-for', ',', 1)), 'unknown');
  select encode(sha256(convert_to(salt || v_ip, 'UTF8')), 'hex') into v_hash from private.rate_salt limit 1;

  -- One at a time, so parallel requests cannot slip past the limits.
  perform pg_advisory_xact_lock(hashtext('submit_inquiry'));
  delete from private.inquiry_attempts where created_at < now() - interval '2 days';

  if (select count(*) from private.inquiry_attempts
        where ip_hash = v_hash and created_at > now() - interval '1 hour') >= 5
     or (select count(*) from private.inquiry_attempts
        where email = v_email and created_at > now() - interval '1 hour') >= 3
     or (select count(*) from private.inquiry_attempts
        where created_at > now() - interval '1 day') >= 300
  then
    return jsonb_build_object('status', 'rate_limited');
  end if;

  insert into private.inquiry_attempts (ip_hash, email) values (v_hash, v_email);

  insert into public.inquiries (
    full_name, whatsapp_number, email, company, service_id, service_name, project_description,
    additional_requirements, budget, preferred_date, authorization_confirmed
  ) values (
    trim(p_full_name), v_phone, v_email, nullif(trim(p_company), ''), v_service.id, v_service.name,
    trim(p_project_description), nullif(trim(p_additional_requirements), ''),
    nullif(trim(p_budget), ''), p_preferred_date, coalesce(p_authorization_confirmed, false)
  );

  return jsonb_build_object('status', 'saved');
end $$;
revoke all on function public.submit_inquiry from public;
grant execute on function public.submit_inquiry to anon, authenticated;

-- --------------------------------------------------------------- storage
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 5242880,
        array['image/webp', 'image/jpeg', 'image/png', 'image/avif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Images are served from the bucket's public URL, which needs no select policy.
-- Only admins can list, add, replace or remove files.
create policy "Portfolio admins list images" on storage.objects
  for select to authenticated using (bucket_id = 'portfolio' and (select private.is_admin()));
create policy "Portfolio admins upload images" on storage.objects
  for insert to authenticated with check (bucket_id = 'portfolio' and (select private.is_admin()));
create policy "Portfolio admins replace images" on storage.objects
  for update to authenticated
  using (bucket_id = 'portfolio' and (select private.is_admin()))
  with check (bucket_id = 'portfolio' and (select private.is_admin()));
create policy "Portfolio admins delete images" on storage.objects
  for delete to authenticated using (bucket_id = 'portfolio' and (select private.is_admin()));
