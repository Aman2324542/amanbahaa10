-- ================================================================
-- AmanBahaa10 - Database Schema (PostgreSQL / Supabase)
-- ================================================================

create extension if not exists "uuid-ossp";

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  role text not null default 'student' check (role in ('student','admin')),
  points int not null default 0,
  streak int not null default 0,
  last_study_date date,
  created_at timestamptz default now()
);

-- Subjects
create table if not exists public.subjects (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  color text not null default '#3b82f6',
  teacher text,
  description text,
  created_at timestamptz default now()
);

-- Tasks
create table if not exists public.tasks (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  title text not null,
  description text,
  type text not null default 'homework' check (type in ('homework','study','exam','project')),
  priority text not null default 'medium' check (priority in ('low','medium','high')),
  status text not null default 'pending' check (status in ('pending','in_progress','completed')),
  due_date timestamptz,
  created_at timestamptz default now(),
  completed_at timestamptz
);

-- Schedule slots
create table if not exists public.schedule_slots (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  day_of_week int not null check (day_of_week between 0 and 6),
  start_time text not null,
  end_time text not null,
  note text,
  created_at timestamptz default now()
);

-- Resources (Library)
create table if not exists public.resources (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  title text not null,
  type text not null default 'link' check (type in ('file','link','video')),
  url text not null,
  description text,
  stage text,
  favorite boolean not null default false,
  created_at timestamptz default now()
);

-- Quizzes
create table if not exists public.quizzes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  title text not null,
  description text,
  questions jsonb not null default '[]'::jsonb,
  created_at timestamptz default now()
);

-- Quiz attempts
create table if not exists public.quiz_attempts (
  id uuid primary key default uuid_generate_v4(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  score int not null,
  total int not null,
  answers jsonb not null default '[]'::jsonb,
  completed_at timestamptz default now()
);

-- Focus sessions
create table if not exists public.focus_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  duration_minutes int not null,
  started_at timestamptz not null,
  completed_at timestamptz not null,
  note text
);

-- Achievements
create table if not exists public.achievements (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  key text not null,
  title text not null,
  icon text not null,
  earned_at timestamptz default now()
);

-- Reports (admin moderation)
create table if not exists public.reports (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete set null,
  target_type text not null,
  target_id text not null,
  reason text not null,
  status text not null default 'open' check (status in ('open','reviewed','dismissed')),
  created_at timestamptz default now()
);

-- ================================================================
-- Row Level Security
-- ================================================================
alter table public.profiles         enable row level security;
alter table public.subjects         enable row level security;
alter table public.tasks            enable row level security;
alter table public.schedule_slots   enable row level security;
alter table public.resources        enable row level security;
alter table public.quizzes          enable row level security;
alter table public.quiz_attempts    enable row level security;
alter table public.focus_sessions   enable row level security;
alter table public.achievements     enable row level security;
alter table public.reports          enable row level security;

-- Helper: check if requesting user is admin
create or replace function public.is_admin() returns boolean as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$ language sql security definer stable;

-- Profiles
create policy "profiles_self_select" on public.profiles for select using (auth.uid() = id or public.is_admin());
create policy "profiles_self_update" on public.profiles for update using (auth.uid() = id);
create policy "profiles_admin_all"    on public.profiles for all using (public.is_admin());

-- Per-user tables: allow owner OR admin
create policy "subjects_owner" on public.subjects for all using (auth.uid() = user_id or public.is_admin());
create policy "tasks_owner" on public.tasks for all using (auth.uid() = user_id or public.is_admin());
create policy "slots_owner" on public.schedule_slots for all using (auth.uid() = user_id or public.is_admin());
create policy "resources_owner" on public.resources for all using (auth.uid() = user_id or public.is_admin());
create policy "quizzes_owner" on public.quizzes for all using (auth.uid() = user_id or public.is_admin());
create policy "attempts_owner" on public.quiz_attempts for all using (auth.uid() = user_id or public.is_admin());
create policy "focus_owner" on public.focus_sessions for all using (auth.uid() = user_id or public.is_admin());
create policy "achievements_owner" on public.achievements for all using (auth.uid() = user_id or public.is_admin());
create policy "reports_owner" on public.reports for select using (auth.uid() = user_id or public.is_admin());
create policy "reports_insert" on public.reports for insert with check (auth.uid() = user_id);
create policy "reports_admin_update" on public.reports for update using (public.is_admin());

-- Trigger: create profile after signup
create or replace function public.handle_new_user() returns trigger as $$
begin
  insert into public.profiles (id, name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    'student'
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
