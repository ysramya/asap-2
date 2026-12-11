-- Run once in Supabase: SQL Editor → New query → paste → Run.

-- One row per person, holding their tasks, calendar, settings and garden.
create table if not exists public.user_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Each person can only read and change their own row.
alter table public.user_data enable row level security;

create policy "Own data only" on public.user_data
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.user_data to authenticated;
