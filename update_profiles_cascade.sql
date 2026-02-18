-- Add ON DELETE CASCADE to user-related tables
-- This ensures that when a user is deleted from auth.users, their data is automatically cleaned up.

-- 1. Update profiles table (links to auth.users)
-- Drop existing constraint if named predictably (standard Supabase naming)
ALTER TABLE public.profiles
DROP CONSTRAINT IF EXISTS profiles_id_fkey;

-- Re-add with ON DELETE CASCADE
ALTER TABLE public.profiles
ADD CONSTRAINT profiles_id_fkey
FOREIGN KEY (id)
REFERENCES auth.users(id)
ON DELETE CASCADE;

-- 2. Update activities table (links to profiles)
ALTER TABLE public.activities
DROP CONSTRAINT IF EXISTS activities_user_id_fkey;

ALTER TABLE public.activities
ADD CONSTRAINT activities_user_id_fkey
FOREIGN KEY (user_id)
REFERENCES public.profiles(id)
ON DELETE CASCADE;

-- 3. Update activity_logs table (links to profiles)
ALTER TABLE public.activity_logs
DROP CONSTRAINT IF EXISTS activity_logs_user_id_fkey;

ALTER TABLE public.activity_logs
ADD CONSTRAINT activity_logs_user_id_fkey
FOREIGN KEY (user_id)
REFERENCES public.profiles(id)
ON DELETE CASCADE;
