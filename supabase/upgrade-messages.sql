-- Urban Makhzan — messages from the website's "Write to us" form.
-- Run once in Supabase → SQL Editor. Safe to run more than once.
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
