-- Trips and community place suggestions for Sabai v4.
-- Tables already exist in the Sabai Supabase project; this file records the intended schema and policies.

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id),
  title text not null,
  days_json jsonb not null default '[]'::jsonb,
  meta_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.place_suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id),
  author_name text,
  place_name text not null,
  destination text not null,
  category text not null,
  note text,
  maps_url text,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

alter table public.trips enable row level security;
alter table public.place_suggestions enable row level security;

create index if not exists trips_user_updated_idx on public.trips (user_id, updated_at desc);
create index if not exists place_suggestions_user_created_idx on public.place_suggestions (user_id, created_at desc);
