-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create profiles table linked to auth.users
create table public.profiles (
  id uuid references auth.users not null primary key,
  email text,
  username text,
  avatar_url text,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable RLS for profiles
alter table public.profiles enable row level security;

create policy "Users can view own profile" 
  on public.profiles for select 
  using (auth.uid() = id);

create policy "Users can update own profile" 
  on public.profiles for update 
  using (auth.uid() = id);

-- Create activities table
create table public.activities (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  name text not null,
  points integer not null default 0,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable RLS for activities
alter table public.activities enable row level security;

create policy "Users can manage own activities" 
  on public.activities for all 
  using (auth.uid() = user_id);

-- Create activity_logs table
create table public.activity_logs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  activity_id uuid references public.activities(id) on delete cascade not null,
  log_date date default current_date not null,
  points_earned integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  constraint unique_daily_log unique (user_id, activity_id, log_date)
);

-- Enable RLS for logs
alter table public.activity_logs enable row level security;

create policy "Users can manage own logs" 
  on public.activity_logs for all 
  using (auth.uid() = user_id);

-- Function to handle new user creation
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for new user creation
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
