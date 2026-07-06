-- MB Fitness — Work-Life Body System
-- Run this in Supabase SQL Editor (one time, after creating the project)

-- ============ TABLES ============

-- Every auth user gets a profile row. Role decides what they see.
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'client' check (role in ('client', 'coach')),
  name text not null default '',
  start_date date,
  status text not null default 'active' check (status in ('active', 'paused')),
  created_at timestamptz not null default now()
);

-- One program per client. Structure stored as JSONB:
-- weeks: [{ week: 1, days: [{ day: "Day 1 — Push", exercises: [{ name, sets, reps, notes }] }] }]
create table programs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  title text not null default '12-Week Programme',
  weeks jsonb not null default '[]',
  updated_at timestamptz not null default now()
);

-- Per-session logs. One row per exercise performed.
create table workout_logs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  logged_on date not null default current_date,
  exercise text not null,
  weight numeric,
  sets int,
  reps int,
  notes text,
  created_at timestamptz not null default now()
);

-- One meal plan per client.
-- meals: [{ name: "Meal 1", items: "..." }], shopping_list: ["item", ...]
create table meal_plans (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  calories int,
  protein int,
  carbs int,
  fat int,
  meals jsonb not null default '[]',
  shopping_list jsonb not null default '[]',
  updated_at timestamptz not null default now()
);

-- Weekly check-ins. Weight + notes + photos only (v1).
create table check_ins (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id) on delete cascade,
  weight numeric,
  training_notes text,
  nutrition_notes text,
  energy int check (energy between 1 and 5),
  anything_else text,
  photo_paths jsonb not null default '[]',
  reviewed boolean not null default false,
  created_at timestamptz not null default now()
);

-- Shared resource library. Not client-specific.
create table resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Guides',
  kind text not null default 'link' check (kind in ('link', 'video', 'pdf')),
  url text not null,
  description text,
  created_at timestamptz not null default now()
);

-- ============ AUTO-CREATE PROFILE ON SIGNUP ============

create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============ ROW LEVEL SECURITY ============

alter table profiles enable row level security;
alter table programs enable row level security;
alter table workout_logs enable row level security;
alter table meal_plans enable row level security;
alter table check_ins enable row level security;
alter table resources enable row level security;

-- Helper: is the current user the coach?
create or replace function public.is_coach()
returns boolean
language sql security definer set search_path = public stable
as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'coach');
$$;

-- profiles: you can read your own; coach reads/edits all
create policy "own profile read" on profiles for select using (id = auth.uid());
create policy "coach profiles all" on profiles for all using (public.is_coach());

-- programs: client reads own; coach full access
create policy "client reads own program" on programs for select using (client_id = auth.uid());
create policy "coach programs all" on programs for all using (public.is_coach());

-- workout_logs: client full access to own; coach reads all
create policy "client own logs" on workout_logs for all using (client_id = auth.uid());
create policy "coach reads logs" on workout_logs for select using (public.is_coach());

-- meal_plans: client reads own; coach full access
create policy "client reads own meal plan" on meal_plans for select using (client_id = auth.uid());
create policy "coach meal plans all" on meal_plans for all using (public.is_coach());

-- check_ins: client inserts + reads own; coach reads + updates all
create policy "client own checkins insert" on check_ins for insert with check (client_id = auth.uid());
create policy "client own checkins read" on check_ins for select using (client_id = auth.uid());
create policy "coach checkins read" on check_ins for select using (public.is_coach());
create policy "coach checkins update" on check_ins for update using (public.is_coach());

-- resources: any signed-in user reads; coach manages
create policy "resources read" on resources for select using (auth.uid() is not null);
create policy "coach resources all" on resources for all using (public.is_coach());

-- ============ STORAGE ============
-- Create a PRIVATE bucket named: checkin-photos  (Dashboard → Storage → New bucket)
-- Then run these policies:

create policy "client uploads own photos" on storage.objects
  for insert with check (
    bucket_id = 'checkin-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "client reads own photos" on storage.objects
  for select using (
    bucket_id = 'checkin-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "coach reads all photos" on storage.objects
  for select using (bucket_id = 'checkin-photos' and public.is_coach());

-- ============ AFTER MO'S FIRST LOGIN ============
-- Log in once with your own email, then run this to make yourself the coach:
-- update profiles set role = 'coach', name = 'Mo' where id = (select id from auth.users where email = 'YOUR_EMAIL_HERE');
