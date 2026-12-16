-- Run this SQL in your Supabase project's SQL Editor
-- Enables real-time nearby matching and anonymous ephemeral chat for "Відгукнись"

create table if not exists public.signals (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  intent text not null check (intent in ('romance', 'friends', 'event')),
  gender text not null check (gender in ('girl', 'boy')),
  seeking text not null check (seeking in ('girl', 'boy', 'any')),
  has_partner boolean not null default false,
  lat double precision not null,
  lng double precision not null,
  matched_room_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null,
  sender_id text not null,
  kind text not null default 'text',
  text text not null,
  lat double precision,
  lng double precision,
  duration integer,
  created_at timestamptz not null default now()
);

-- Enable Realtime on both tables
alter publication supabase_realtime add table public.signals;
alter publication supabase_realtime add table public.messages;

-- Basic RLS (open anonymous MVP — tighten with Supabase Auth later)
alter table public.signals enable row level security;
alter table public.messages enable row level security;

create policy "Allow anonymous signals" on public.signals
  for all using (true) with check (true);

create policy "Allow anonymous messages" on public.messages
  for all using (true) with check (true);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id text not null,
  room_id uuid,
  reason text not null,
  created_at timestamptz not null default now()
);

alter table public.reports enable row level security;

create policy "Allow anonymous reports" on public.reports
  for insert with check (true);
