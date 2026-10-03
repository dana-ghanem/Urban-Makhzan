-- Urban Makhzan — visitor analytics (private, inside this project).
-- Run once in Supabase → SQL Editor. Safe to run more than once.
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
