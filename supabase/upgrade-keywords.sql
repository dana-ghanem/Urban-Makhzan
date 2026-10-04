-- Urban Makhzan — keywords on articles, publications and projects.
-- Run once in Supabase → SQL Editor. Safe to run more than once.
-- Items sharing keywords are shown to visitors as related content.
alter table public.articles add column if not exists keywords text[] not null default '{}';
alter table public.publications add column if not exists keywords text[] not null default '{}';
alter table public.projects add column if not exists keywords text[] not null default '{}';
create index if not exists articles_keywords_idx on public.articles using gin (keywords);
create index if not exists publications_keywords_idx on public.publications using gin (keywords);
create index if not exists projects_keywords_idx on public.projects using gin (keywords);
