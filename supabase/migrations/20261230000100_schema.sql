-- Portfolio schema: tables, constraints, indexes and triggers.
-- Access rules live in the next migration.

create schema if not exists private;
revoke all on schema private from public;

-- ---------------------------------------------------------------- helpers

create or replace function private.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- https only, which also rules out "javascript:" links. Plain http is accepted
-- for this machine, so images work with a local Supabase stack.
create or replace function private.is_web_url_or_null(value text)
returns boolean language sql immutable set search_path = '' as $$
  select value is null or value ~* '^(https://|http://(localhost|127\.0\.0\.1)(:[0-9]+)?/)[^[:space:]]+$'
$$;

-- ------------------------------------------------------------------ roles

create table public.user_roles (
  user_id    uuid not null references auth.users (id) on delete cascade,
  role       text not null check (role in ('admin')),
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);
comment on table public.user_roles is
  'Who may administer the site. Rows are added from the SQL editor only; no API role can write here.';

-- ---------------------------------------------------------------- profile

create table public.profiles (
  id                  uuid primary key default gen_random_uuid(),
  singleton           boolean not null default true unique check (singleton),
  full_name           text not null check (char_length(full_name) between 1 and 120),
  headline            text not null default '',
  biography           text not null default '',
  profile_image       text check (private.is_web_url_or_null(profile_image)),
  location            text not null default '',
  email               text check (email is null or email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  whatsapp_number     text check (whatsapp_number is null or whatsapp_number ~ '^[1-9][0-9]{7,14}$'),
  availability_status text not null default '',
  social_links        jsonb not null default '{}'::jsonb check (jsonb_typeof(social_links) = 'object'),
  updated_at          timestamptz not null default now()
);
comment on table public.profiles is
  'The single public profile. Every column here is shown to visitors, so keep private details out.';

-- --------------------------------------------------------------- projects

create table public.projects (
  id                uuid primary key default gen_random_uuid(),
  title             text not null check (char_length(title) between 1 and 160),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  short_description text not null default '',
  full_description  text not null default '',
  problem           text not null default '',
  solution          text not null default '',
  implementation    text not null default '',
  challenges        text not null default '',
  category          text not null check (category in (
                      'software-development', 'cybersecurity', 'web-applications',
                      'ai-automation', 'infrastructure', 'research')),
  -- Null means "not stated": the public site then shows no status at all.
  status            text check (status in ('completed', 'in_progress', 'research', 'archived')),
  technologies      text[] not null default '{}',
  thumbnail_url     text check (private.is_web_url_or_null(thumbnail_url)),
  thumbnail_alt     text not null default '',
  gallery           jsonb not null default '[]'::jsonb check (jsonb_typeof(gallery) = 'array'),
  updates           jsonb not null default '[]'::jsonb check (jsonb_typeof(updates) = 'array'),
  github_url        text check (private.is_web_url_or_null(github_url)),
  live_url          text check (private.is_web_url_or_null(live_url)),
  documentation_url text check (private.is_web_url_or_null(documentation_url)),
  featured          boolean not null default false,
  published         boolean not null default false,
  published_at      date,
  display_order     integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index projects_public_order_idx on public.projects (display_order, created_at desc) where published;
create index projects_category_idx on public.projects (category);

-- --------------------------------------------------------------- services

create table public.services (
  id                     uuid primary key default gen_random_uuid(),
  name                   text not null check (char_length(name) between 1 and 160),
  slug                   text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description            text not null default '',
  deliverables           text[] not null default '{}',
  client_type            text not null default '',
  starting_price         numeric(14, 2) check (starting_price is null or starting_price > 0),
  currency               text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  requires_authorization boolean not null default false,
  active                 boolean not null default true,
  display_order          integer not null default 0,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);
create index services_active_order_idx on public.services (display_order) where active;

-- -------------------------------------------------------------- inquiries

create table public.inquiries (
  id                      uuid primary key default gen_random_uuid(),
  full_name               text not null check (char_length(full_name) between 2 and 120),
  whatsapp_number         text not null check (whatsapp_number ~ '^[1-9][0-9]{7,14}$'),
  email                   text not null check (char_length(email) <= 254),
  company                 text check (char_length(company) <= 160),
  service_id              uuid references public.services (id) on delete set null,
  -- Kept so an inquiry still reads correctly after its service is renamed or removed.
  service_name            text not null,
  project_description     text not null check (char_length(project_description) between 20 and 1500),
  additional_requirements text check (char_length(additional_requirements) <= 800),
  budget                  text check (char_length(budget) <= 120),
  preferred_date          date,
  authorization_confirmed boolean not null default false,
  status                  text not null default 'new' check (status in (
                            'new', 'contacted', 'in_discussion', 'completed', 'archived')),
  created_at              timestamptz not null default now()
);
create index inquiries_created_idx on public.inquiries (created_at desc);
create index inquiries_status_idx on public.inquiries (status);
create index inquiries_service_idx on public.inquiries (service_id);

-- --------------------------------------------------------------- settings

create table public.site_settings (
  id            uuid primary key default gen_random_uuid(),
  setting_key   text not null unique check (setting_key ~ '^[a-z][a-z0-9_]*$'),
  setting_value jsonb not null default '{}'::jsonb,
  is_public     boolean not null default false,
  updated_at    timestamptz not null default now()
);

-- --------------------------------------------------------------- triggers

create or replace function private.stamp_publication()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.published and new.published_at is null then
    new.published_at = current_date;
  end if;
  return new;
end $$;

create trigger profiles_touch      before update on public.profiles      for each row execute function private.touch_updated_at();
create trigger projects_touch      before update on public.projects      for each row execute function private.touch_updated_at();
create trigger services_touch      before update on public.services      for each row execute function private.touch_updated_at();
create trigger site_settings_touch before update on public.site_settings for each row execute function private.touch_updated_at();
create trigger projects_publish    before insert or update on public.projects for each row execute function private.stamp_publication();
