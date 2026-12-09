-- StudioSpace AI — Complete PostgreSQL + RLS Schema
create extension if not exists "pgcrypto";

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  avatar_url text,
  preferred_language text default 'en',
  updated_at timestamptz default now()
);
alter table public.profiles enable row level security;
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- 2. Designs (Projects / Rooms)
create table if not exists public.designs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  room_type text default 'Living Room',
  status text default 'draft' check (status in ('draft', 'analyzing', 'in_progress', 'completed', 'archived')),
  editing_mode text default 'photo' check (editing_mode in ('photo', '3d')),
  selected_theme text default 'Modern',
  vastu_enabled boolean default false,
  is_favorite boolean default false,
  room_dimensions jsonb default '{"lengthFt": 14, "widthFt": 12, "heightFt": 10}'::jsonb,
  scene_json jsonb default '[]'::jsonb,
  initial_scene_json jsonb default '[]'::jsonb,
  estimated_budget_inr numeric default 0,
  is_public boolean default false,
  share_token text unique default encode(gen_random_bytes(8), 'hex'),
  last_viewed_at timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists idx_designs_user_id on public.designs(user_id);
alter table public.designs enable row level security;
create policy "Users manage own designs" on public.designs for all using (auth.uid() = user_id);
create policy "Public read shared designs" on public.designs for select using (is_public = true);

-- 3. Room Photos
create table if not exists public.room_photos (
  id uuid primary key default gen_random_uuid(),
  design_id uuid not null references public.designs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null,
  public_url text,
  mime_type text,
  file_size_bytes bigint,
  is_primary boolean default true,
  created_at timestamptz default now()
);
alter table public.room_photos enable row level security;
create policy "Users manage own room_photos" on public.room_photos for all using (auth.uid() = user_id);

-- 4. Room Analyses
create table if not exists public.room_analyses (
  id uuid primary key default gen_random_uuid(),
  design_id uuid not null references public.designs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  analysis_json jsonb not null,
  created_at timestamptz default now()
);
alter table public.room_analyses enable row level security;
create policy "Users manage own room_analyses" on public.room_analyses for all using (auth.uid() = user_id);

-- 5. Design Versions (Live Photo & 3D snapshots)
create table if not exists public.design_versions (
  id uuid primary key default gen_random_uuid(),
  design_id uuid not null references public.designs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null check (mode in ('photo', '3d')),
  image_url text,
  config_json jsonb,
  created_at timestamptz default now()
);
alter table public.design_versions enable row level security;
create policy "Users manage own design_versions" on public.design_versions for all using (auth.uid() = user_id);

-- 6. Design Budgets
create table if not exists public.design_budgets (
  id uuid primary key default gen_random_uuid(),
  design_id uuid not null references public.designs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  tier text default 'medium' check (tier in ('low', 'medium', 'premium')),
  breakdown_json jsonb not null,
  updated_at timestamptz default now()
);
alter table public.design_budgets enable row level security;
create policy "Users manage own design_budgets" on public.design_budgets for all using (auth.uid() = user_id);

-- 7. Design Messages (AI Chat)
create table if not exists public.design_messages (
  id uuid primary key default gen_random_uuid(),
  design_id uuid not null references public.designs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz default now()
);
alter table public.design_messages enable row level security;
create policy "Users manage own design_messages" on public.design_messages for all using (auth.uid() = user_id);
