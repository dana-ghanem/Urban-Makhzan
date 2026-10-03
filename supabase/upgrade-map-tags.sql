-- Urban Makhzan — optional map tag on articles, publications and projects.
-- Run once in Supabase → SQL Editor. Safe to run more than once.
-- The tag is a GeoJSON point, line or polygon; sites keep their PostGIS geometry.
alter table public.articles add column if not exists map_location jsonb;
alter table public.publications add column if not exists map_location jsonb;
alter table public.projects add column if not exists map_location jsonb;
