-- =====================================================================
-- Urban Makhzan — database schema (Supabase / Postgres + PostGIS)
--
-- Run once in the Supabase dashboard: SQL Editor → New query → paste → Run.
-- Safe to re-run: objects are created only if missing.
-- =====================================================================

create extension if not exists postgis with schema extensions;

-- ---------------------------------------------------------------------
-- Admins (permission level only; login itself is Supabase Auth)
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  email text not null,
  role text not null default 'admin',
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where id = auth.uid());
$$;

-- ---------------------------------------------------------------------
-- Media (one upload, shown on both language versions)
-- ---------------------------------------------------------------------
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  file_url text not null,
  storage_path text,
  file_type text not null default 'photo' check (file_type in ('photo', 'video', 'pdf', 'drawing', '3d')),
  width int,
  height int,
  caption_en text not null default '',
  caption_ar text not null default '',
  credit text not null default '',
  owner_table text check (owner_table in ('sites', 'articles', 'publications', 'projects')),
  owner_id uuid,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists media_owner_idx on public.media (owner_table, owner_id);

-- ---------------------------------------------------------------------
-- Sites — geometry is the only spatial column (point / line / polygon)
-- ---------------------------------------------------------------------
create table if not exists public.sites (
  id uuid primary key default gen_random_uuid(),
  urban_makhzan_id text unique not null,
  slug text unique not null,
  name_en text not null default '',
  name_ar text not null default '',
  locality_en text not null default '',
  locality_ar text not null default '',
  type text not null default 'urban',
  governorate text not null default 'beirut',
  caza text not null default '',
  periods text[] not null default '{}',
  condition text not null default 'unassessed',
  geometry extensions.geometry(Geometry, 4326),
  summary_en text not null default '',
  summary_ar text not null default '',
  history_en text not null default '',
  history_ar text not null default '',
  architecture_en text not null default '',
  architecture_ar text not null default '',
  documentation_en text not null default '',
  documentation_ar text not null default '',
  condition_notes_en text not null default '',
  condition_notes_ar text not null default '',
  sources jsonb not null default '[]',
  cover_media_id uuid references public.media (id) on delete set null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists sites_geometry_idx on public.sites using gist (geometry);

-- Read view: geometry as GeoJSON plus an anchor point for labels and cards.
create or replace view public.sites_view with (security_invoker = true) as
select
  s.*,
  extensions.st_asgeojson(s.geometry)::json as geojson,
  extensions.st_asgeojson(extensions.st_pointonsurface(s.geometry))::json as anchor
from public.sites s;

-- Writes send GeoJSON; this keeps the API simple for the admin forms.
create or replace function public.set_site_geometry(site_id uuid, geojson json)
returns void language sql security invoker set search_path = public, extensions as $$
  update public.sites
     set geometry = case when geojson is null then null else st_setsrid(st_geomfromgeojson(geojson::text), 4326) end
   where id = site_id;
$$;

-- ---------------------------------------------------------------------
-- Articles, publications, projects
-- ---------------------------------------------------------------------
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title_en text not null default '',
  title_ar text not null default '',
  excerpt_en text not null default '',
  excerpt_ar text not null default '',
  author_en text not null default '',
  author_ar text not null default '',
  category text not null default 'essay',
  -- Ordered blocks: {type:'p'|'h2'|'quote', en, ar} or {type:'image', media_id}
  body jsonb not null default '[]',
  cover_media_id uuid references public.media (id) on delete set null,
  published_at timestamptz,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.publications (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title_en text not null default '',
  title_ar text not null default '',
  subtitle_en text not null default '',
  subtitle_ar text not null default '',
  authors_en text not null default '',
  authors_ar text not null default '',
  kind_en text not null default '',
  kind_ar text not null default '',
  language_en text not null default '',
  language_ar text not null default '',
  abstract_en text not null default '',
  abstract_ar text not null default '',
  pages int,
  tone text not null default 'ink',
  cover_media_id uuid references public.media (id) on delete set null,
  pdf_file_id uuid references public.media (id) on delete set null,
  published_at timestamptz,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title_en text not null default '',
  title_ar text not null default '',
  location_text_en text not null default '',
  location_text_ar text not null default '',
  summary_en text not null default '',
  summary_ar text not null default '',
  context_en text not null default '',
  context_ar text not null default '',
  concept_en text not null default '',
  concept_ar text not null default '',
  phase_en text not null default '',
  phase_ar text not null default '',
  years text not null default '',
  -- [{name_en, name_ar, role_en, role_ar}]
  team jsonb not null default '[]',
  cover_media_id uuid references public.media (id) on delete set null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Related links — every cross-content connection is one row
-- ---------------------------------------------------------------------
create table if not exists public.related_links (
  id uuid primary key default gen_random_uuid(),
  source_table text not null check (source_table in ('sites', 'articles', 'publications', 'projects')),
  source_id uuid not null,
  target_table text not null check (target_table in ('sites', 'articles', 'publications', 'projects')),
  target_id uuid not null,
  created_at timestamptz not null default now(),
  unique (source_table, source_id, target_table, target_id)
);

-- ---------------------------------------------------------------------
-- updated_at
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

do $$
declare t text;
begin
  foreach t in array array['sites', 'articles', 'publications', 'projects'] loop
    execute format('drop trigger if exists touch_%1$s on public.%1$s', t);
    execute format('create trigger touch_%1$s before update on public.%1$s for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Row level security: visitors read published content, admins do everything
-- ---------------------------------------------------------------------
alter table public.admins enable row level security;
alter table public.media enable row level security;
alter table public.sites enable row level security;
alter table public.articles enable row level security;
alter table public.publications enable row level security;
alter table public.projects enable row level security;
alter table public.related_links enable row level security;

do $$
declare t text;
begin
  foreach t in array array['sites', 'articles', 'publications', 'projects'] loop
    execute format('drop policy if exists "public reads published" on public.%I', t);
    execute format('create policy "public reads published" on public.%I for select using (status = ''published'' or public.is_admin())', t);
    execute format('drop policy if exists "admins write" on public.%I', t);
    execute format('create policy "admins write" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
  foreach t in array array['media', 'related_links'] loop
    execute format('drop policy if exists "public reads" on public.%I', t);
    execute format('create policy "public reads" on public.%I for select using (true)', t);
    execute format('drop policy if exists "admins write" on public.%I', t);
    execute format('create policy "admins write" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

drop policy if exists "admins read admins" on public.admins;
create policy "admins read admins" on public.admins for select to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------
-- Storage: public "media" bucket; only admins upload or delete
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());

-- =====================================================================
-- After running this file, create your first admin:
--   1. Authentication → Users → Add user (email + password, "Auto confirm").
--   2. Run, with that email:
--        insert into public.admins (id, name, email, role)
--        select id, 'Your name', email, 'admin' from auth.users where email = 'urbanmakhzan@gmail.com';
-- =====================================================================

-- ---------------------------------------------------------------------
-- Upgrades for databases created with an earlier version of this file
-- (safe to run any number of times)
-- ---------------------------------------------------------------------
alter table public.media drop constraint if exists media_file_type_check;
alter table public.media add constraint media_file_type_check check (file_type in ('photo', 'video', 'pdf', 'drawing', '3d'));
alter table public.admins drop constraint if exists admins_role_check;
alter table public.admins alter column role set default 'admin';

-- Username sign-in
-- No passwords are stored here: passwords live only in Supabase Auth (hashed).

alter table public.admins add column if not exists username text;
create unique index if not exists admins_username_key on public.admins (lower(username));

-- Turns a username into the login email. Returns nothing for unknown usernames.
create or replace function public.admin_login_email(p_username text)
returns text language sql stable security definer set search_path = public as $$
  select email from public.admins where lower(username) = lower(trim(p_username)) limit 1;
$$;
revoke all on function public.admin_login_email(text) from public;
grant execute on function public.admin_login_email(text) to anon, authenticated;

-- Optional map tag on articles, publications and projects (GeoJSON)
alter table public.articles add column if not exists map_location jsonb;
alter table public.publications add column if not exists map_location jsonb;
alter table public.projects add column if not exists map_location jsonb;

-- ---------------------------------------------------------------------
-- Visitor analytics
-- ---------------------------------------------------------------------
--
-- Stored per page view: the page, the language, phone or desktop, the time,
-- and an anonymous random visitor id kept in the visitor's browser.
-- No names, emails, IP addresses or cookies. Anyone can record a visit;
-- only admins can read the numbers.

create table if not exists public.page_views (
  id bigint generated always as identity primary key,
  path text not null check (char_length(path) <= 300),
  kind text not null default 'other' check (kind in ('home', 'map', 'sites', 'articles', 'publications', 'projects', 'about', 'other')),
  slug text check (char_length(slug) <= 200),
  locale text check (locale in ('en', 'ar')),
  visitor_id uuid,
  device text check (device in ('mobile', 'desktop')),
  visited_at timestamptz not null default now()
);
create index if not exists page_views_visited_at_idx on public.page_views (visited_at);

alter table public.page_views enable row level security;
drop policy if exists "anyone records a visit" on public.page_views;
create policy "anyone records a visit" on public.page_views for insert to anon, authenticated
  with check (visited_at between now() - interval '1 minute' and now() + interval '1 minute');
drop policy if exists "admins read visits" on public.page_views;
create policy "admins read visits" on public.page_views for select to authenticated using (public.is_admin());

-- Aggregates for the dashboard. They run with the caller's rights, so only admins see data.
create or replace function public.analytics_overview(p_days int default 30)
returns json language sql stable security invoker set search_path = public as $$
  select json_build_object(
    'views', count(*),
    'visitors', count(distinct visitor_id),
    'arabic', count(*) filter (where locale = 'ar'),
    'mobile', count(*) filter (where device = 'mobile'))
  from public.page_views
  where visited_at >= now() - make_interval(days => p_days);
$$;

create or replace function public.analytics_top_pages(p_days int default 30, p_limit int default 10)
returns table (kind text, slug text, path text, views bigint, visitors bigint)
language sql stable security invoker set search_path = public as $$
  select kind, slug, min(path), count(*), count(distinct visitor_id)
  from public.page_views
  where visited_at >= now() - make_interval(days => p_days)
  group by kind, slug
  order by count(*) desc
  limit p_limit;
$$;

-- Day of week (1 = Monday … 7 = Sunday) and hour, in Beirut time.
create or replace function public.analytics_heatmap(p_days int default 30)
returns table (dow int, hour int, views bigint)
language sql stable security invoker set search_path = public as $$
  select extract(isodow from visited_at at time zone 'Asia/Beirut')::int,
         extract(hour from visited_at at time zone 'Asia/Beirut')::int,
         count(*)
  from public.page_views
  where visited_at >= now() - make_interval(days => p_days)
  group by 1, 2;
$$;

create or replace function public.analytics_daily(p_days int default 30)
returns table (day date, views bigint, visitors bigint)
language sql stable security invoker set search_path = public as $$
  select (visited_at at time zone 'Asia/Beirut')::date, count(*), count(distinct visitor_id)
  from public.page_views
  where visited_at >= now() - make_interval(days => p_days)
  group by 1
  order by 1;
$$;

revoke all on function public.analytics_overview(int), public.analytics_top_pages(int, int), public.analytics_heatmap(int), public.analytics_daily(int) from public, anon;
grant execute on function public.analytics_overview(int), public.analytics_top_pages(int, int), public.analytics_heatmap(int), public.analytics_daily(int) to authenticated;

-- ---------------------------------------------------------------------
-- Messages from the website
-- ---------------------------------------------------------------------
-- Visitors can send a message; only admins can read, mark or delete them.

create table if not exists public.contact_messages (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 200),
  email text not null check (char_length(email) between 3 and 200),
  subject text not null default '' check (char_length(subject) <= 120),
  message text not null check (char_length(message) between 1 and 5000),
  locale text check (locale in ('en', 'ar')),
  handled boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists contact_messages_created_idx on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;
drop policy if exists "anyone sends a message" on public.contact_messages;
create policy "anyone sends a message" on public.contact_messages for insert to anon, authenticated
  with check (handled = false and created_at between now() - interval '1 minute' and now() + interval '1 minute');
drop policy if exists "admins read messages" on public.contact_messages;
create policy "admins read messages" on public.contact_messages for select to authenticated using (public.is_admin());
drop policy if exists "admins update messages" on public.contact_messages;
create policy "admins update messages" on public.contact_messages for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admins delete messages" on public.contact_messages;
create policy "admins delete messages" on public.contact_messages for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------
-- Keywords (related content)
-- ---------------------------------------------------------------------
-- Items sharing keywords are shown to visitors as related content.
alter table public.articles add column if not exists keywords text[] not null default '{}';
alter table public.publications add column if not exists keywords text[] not null default '{}';
alter table public.projects add column if not exists keywords text[] not null default '{}';
create index if not exists articles_keywords_idx on public.articles using gin (keywords);
create index if not exists publications_keywords_idx on public.publications using gin (keywords);
create index if not exists projects_keywords_idx on public.projects using gin (keywords);
