
-- Create app_role enum
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
    CREATE TYPE public.app_role AS ENUM ('student', 'lecturer', 'admin');
  END IF;
END $$;

-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY,
  email text,
  name text,
  role public.app_role DEFAULT 'student',
  student_id text,
  department text,
  course text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS but with a public policy for testing
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create a policy that allows public access for testing
CREATE POLICY IF NOT EXISTS "Allow public access for testing" ON public.profiles
  FOR ALL USING (true);
