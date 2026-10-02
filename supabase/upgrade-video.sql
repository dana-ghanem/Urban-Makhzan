-- Urban Makhzan — allow video uploads (run once in Supabase → SQL Editor).
-- Safe to run more than once.
alter table public.media drop constraint if exists media_file_type_check;
alter table public.media add constraint media_file_type_check check (file_type in ('photo', 'video', 'pdf', 'drawing', '3d'));
alter table public.admins drop constraint if exists admins_role_check;
alter table public.admins alter column role set default 'admin';
