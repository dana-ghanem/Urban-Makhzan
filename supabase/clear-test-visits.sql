-- Urban Makhzan — delete visits recorded during development and testing.
-- Run once in Supabase → SQL Editor, BEFORE the website is published:
-- until then, every recorded visit came from testing on a computer.
delete from public.page_views;
