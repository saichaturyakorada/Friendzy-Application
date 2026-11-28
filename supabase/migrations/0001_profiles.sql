-- FRIENDZY — Phase 2, Task 2.3: profiles table + Row Level Security
--
-- HOW TO APPLY:
--   Supabase Dashboard -> your project -> SQL Editor -> New query
--   -> paste this whole file -> Run.
--
-- Safe to run more than once: all statements use IF NOT EXISTS / IF EXISTS.

-- 1. One profile row per user ------------------------------------------------
-- `id` is the same UUID as the user in auth.users. When a user is deleted,
-- their profile is deleted too (ON DELETE CASCADE).
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'One profile row per authenticated FRIENDZY user.';

-- 2. Keep updated_at accurate -----------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- 3. Create a profile automatically when someone signs up ------------------
-- SECURITY DEFINER lets this function write the profile even though the new
-- user cannot yet pass RLS. `on conflict do nothing` keeps it safe to retry.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'avatar_url', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Row Level Security: a user sees and edits only their own profile ------
alter table public.profiles enable row level security;

drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 5. Permissions -----------------------------------------------------------
-- No DELETE for normal users; deleting the auth user cascades automatically.
-- The anon role receives no access at all.
grant select, insert, update on public.profiles to authenticated;
