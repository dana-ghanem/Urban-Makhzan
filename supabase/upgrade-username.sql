-- Urban Makhzan — sign in with a username instead of an email.
-- Run once in Supabase → SQL Editor. Safe to run more than once.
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
