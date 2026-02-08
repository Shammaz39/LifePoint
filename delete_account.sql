-- 1. Update Foreign Keys to Cascade Delete
-- This ensures that when a user is deleted, their data (Activities, Logs) is automatically wiped.

-- Activities -> Profiles (User)
alter table public.activities
drop constraint if exists activities_user_id_fkey,
add constraint activities_user_id_fkey
  foreign key (user_id)
  references public.profiles(id)
  on delete cascade;

-- Activity Logs -> Profiles (User)
alter table public.activity_logs
drop constraint if exists activity_logs_user_id_fkey,
add constraint activity_logs_user_id_fkey
  foreign key (user_id)
  references public.profiles(id)
  on delete cascade;

-- 2. Create Delete Account Function
-- This function allows a user to delete their OWN account from auth.users.
-- It runs with 'security definer' to bypass normal RLS for the auth table.

create or replace function delete_own_account()
returns void
language plpgsql
security definer
as $$
begin
  delete from auth.users where id = auth.uid();
end;
$$;

-- 3. Grant Permission
-- IMPORTANT: Allow logged-in users to actually call this function!
grant execute on function delete_own_account() to authenticated;
