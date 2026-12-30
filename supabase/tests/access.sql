-- Permission and inquiry tests. Any failed assertion aborts the run.
\set ON_ERROR_STOP on
insert into auth.users values
  ('00000000-0000-0000-0000-00000000000a', 'admin@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'member@example.com');
insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-00000000000a', 'admin');
insert into public.projects (title, slug, category) values ('Hidden draft', 'hidden-draft', 'research');
insert into public.services (name, slug, active) values ('Hidden service', 'hidden-service', false);
insert into public.site_settings (setting_key) values ('private_note');

create function pg_temp.denied(statement text) returns void language plpgsql as $$
declare n bigint;
begin
  begin
    execute statement;
    get diagnostics n = row_count;
  exception when insufficient_privilege then return;
  end;
  if n > 0 then raise exception 'NOT DENIED: %', statement; end if;
end $$;
create function pg_temp.check(ok boolean, label text) returns void language plpgsql as $$
begin if ok is not true then raise exception 'FAILED: %', label; end if; raise notice 'ok  %', label; end $$;
create function pg_temp.submit(mail text, extra jsonb default '{}') returns text language sql as $$
  select public.submit_inquiry(
    p_full_name => coalesce(extra ->> 'name', 'Test Person'), p_whatsapp_number => coalesce(extra ->> 'phone', '+255 700 000 000'),
    p_email => mail, p_service_slug => coalesce(extra ->> 'service', 'website-development'),
    p_project_description => 'A description that is long enough to pass.',
    p_authorization_confirmed => coalesce((extra ->> 'auth')::boolean, false), p_website => extra ->> 'website') ->> 'status' $$;

-- ---------------------------------------------------------------- visitor
set role anon;
set request.headers = '{"cf-connecting-ip":"203.0.113.1"}';
select pg_temp.check((select count(*) from public.projects) = 6, 'visitor sees only published projects');
select pg_temp.check((select count(*) from public.services) = 10, 'visitor sees only active services');
select pg_temp.check((select count(*) from public.site_settings) = 4, 'visitor sees only public settings');
select pg_temp.denied('select * from public.inquiries');
select pg_temp.denied('select * from public.user_roles');
select pg_temp.denied('select * from private.inquiry_attempts');
select pg_temp.denied('select * from private.rate_salt');
select pg_temp.denied('select private.is_admin()');
select pg_temp.denied('update public.projects set title = ''x''');
select pg_temp.denied('delete from public.services');
select pg_temp.denied('update public.profiles set email = ''x@example.com''');
select pg_temp.denied($q$insert into public.inquiries (full_name, whatsapp_number, email, service_name, project_description)
  values ('Direct', '255700000000', 'a@example.com', 'x', 'Twenty characters or more here')$q$);
select pg_temp.denied($q$insert into storage.objects (bucket_id, name) values ('portfolio', 'x.webp')$q$);
select pg_temp.check(true, 'visitor cannot write or read private data');

select pg_temp.check(pg_temp.submit('one@example.com') = 'saved', 'valid inquiry is saved');
select pg_temp.check(pg_temp.submit('one@example.com', '{"website":"spam"}') = 'rejected', 'honeypot is rejected');
select pg_temp.check(pg_temp.submit('not-an-email') = 'invalid', 'bad email is invalid');
select pg_temp.check(pg_temp.submit('one@example.com', '{"phone":"0712345678"}') = 'invalid', 'number without country code is invalid');
select pg_temp.check(pg_temp.submit('one@example.com', '{"service":"hidden-service"}') = 'invalid', 'inactive service is invalid');
select pg_temp.check(pg_temp.submit('one@example.com', '{"service":"web-application-security-assessment"}') = 'invalid', 'security work needs authorization');
select pg_temp.check(pg_temp.submit('one@example.com', '{"service":"web-application-security-assessment","auth":true}') = 'saved', 'authorized security inquiry is saved');
select pg_temp.check(pg_temp.submit('one@example.com') = 'saved', 'third inquiry is saved');
select pg_temp.check(pg_temp.submit('one@example.com') = 'rate_limited', 'fourth from one email is limited');
select pg_temp.check(pg_temp.submit('two@example.com') = 'saved', 'another email may still write');
select pg_temp.check(pg_temp.submit('three@example.com') = 'saved', 'fifth from one address is saved');
select pg_temp.check(pg_temp.submit('four@example.com') = 'rate_limited', 'sixth from one address is limited');
set request.headers = '{"cf-connecting-ip":"203.0.113.2"}';
select pg_temp.check(pg_temp.submit('four@example.com') = 'saved', 'a different address is not limited');
reset role;

-- ------------------------------------------------- signed in, not an admin
set role authenticated;
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
select pg_temp.check((select count(*) from public.projects) = 6, 'member sees no drafts');
select pg_temp.check((select count(*) from public.inquiries) = 0, 'member sees no inquiries');
select pg_temp.check((select count(*) from public.user_roles) = 0, 'member has no role');
select pg_temp.denied($q$insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-00000000000b', 'admin')$q$);
select pg_temp.denied('update public.projects set title = ''x''');
select pg_temp.denied('delete from public.projects');
select pg_temp.denied('update public.inquiries set status = ''archived''');
select pg_temp.denied('update public.profiles set full_name = ''x''');
select pg_temp.denied('update public.site_settings set is_public = true');
select pg_temp.denied($q$insert into public.projects (title, slug, category) values ('x', 'x', 'research')$q$);
select pg_temp.denied($q$insert into storage.objects (bucket_id, name) values ('portfolio', 'x.webp')$q$);
select pg_temp.check(true, 'member cannot write anything or promote themselves');

-- ------------------------------------------------------------------ admin
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
select pg_temp.check((select count(*) from public.projects) = 7, 'admin sees drafts');
select pg_temp.check((select count(*) from public.services) = 11, 'admin sees disabled services');
select pg_temp.check((select count(*) from public.inquiries) = 6, 'admin sees inquiries');
insert into public.projects (title, slug, category) values ('New', 'new', 'infrastructure');
update public.projects set published = true where slug = 'new';
select pg_temp.check((select published_at is not null from public.projects where slug = 'new'), 'publishing stamps a date');
delete from public.projects where slug = 'new';
update public.services set starting_price = 250, currency = 'USD' where slug = 'website-development';
update public.inquiries set status = 'contacted' where email = 'two@example.com';
delete from public.inquiries where email = 'three@example.com';
update public.profiles set whatsapp_number = '255700000000';
update public.site_settings set setting_value = '{"title":"x"}' where setting_key = 'seo';
insert into storage.objects (bucket_id, name) values ('portfolio', 'x.webp');
select pg_temp.denied($q$insert into storage.objects (bucket_id, name) values ('other', 'x.webp')$q$);
select pg_temp.denied('update public.inquiries set email = ''x@example.com''');
select pg_temp.denied($q$insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-00000000000b', 'admin')$q$);
do $$ begin
  update public.projects set github_url = 'javascript:alert(1)' where slug = 'ec-ai';
  raise exception 'NOT DENIED: script link';
exception when check_violation then null; end $$;
select pg_temp.check(true, 'admin can manage content, and unsafe links are refused');
reset role;
