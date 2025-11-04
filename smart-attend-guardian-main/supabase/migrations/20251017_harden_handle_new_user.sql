-- Harden handle_new_user to avoid signup failures on auxiliary table issues
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Create or update profile row from auth metadata
  INSERT INTO public.profiles (
    id,
    email,
    name,
    role,
    student_id,
    department,
    course,
    facial_template
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', ''),
    COALESCE((NEW.raw_user_meta_data->>'role')::public.app_role, 'student'::public.app_role),
    NEW.raw_user_meta_data->>'student_id',
    NEW.raw_user_meta_data->>'department',
    NEW.raw_user_meta_data->>'course',
    NEW.raw_user_meta_data->>'facial_template'
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    name = EXCLUDED.name,
    role = EXCLUDED.role,
    student_id = EXCLUDED.student_id,
    department = EXCLUDED.department,
    course = EXCLUDED.course,
    facial_template = EXCLUDED.facial_template,
    updated_at = now();

  -- Best-effort provisioning of role tables; never block signup if these fail
  BEGIN
    IF COALESCE(NEW.raw_user_meta_data->>'role', 'student') = 'student' THEN
      INSERT INTO public.students (user_id, student_id, department, course)
      VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'student_id', 'stu_' || NEW.id::text),
        NEW.raw_user_meta_data->>'department',
        NEW.raw_user_meta_data->>'course'
      )
      ON CONFLICT (user_id) DO NOTHING;
    ELSIF COALESCE(NEW.raw_user_meta_data->>'role', 'student') = 'lecturer' THEN
      INSERT INTO public.lecturers (user_id, employee_id, department, specialization)
      VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'employee_id', 'emp_' || NEW.id::text),
        NEW.raw_user_meta_data->>'department',
        NEW.raw_user_meta_data->>'specialization'
      )
      ON CONFLICT (user_id) DO NOTHING;
    ELSIF COALESCE(NEW.raw_user_meta_data->>'role', 'student') = 'admin' THEN
      -- Cap total admins at 3
      IF (SELECT COUNT(*) FROM public.admins) < 3 THEN
        INSERT INTO public.admins (user_id, employee_id, access_level)
        VALUES (
          NEW.id,
          COALESCE(NEW.raw_user_meta_data->>'employee_id', 'adm_' || NEW.id::text),
          COALESCE(NEW.raw_user_meta_data->>'access_level', 'standard')
        )
        ON CONFLICT (user_id) DO NOTHING;
      END IF;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    -- Do not block signup for auxiliary provisioning errors
    RAISE NOTICE 'Role provisioning failed for user %: %', NEW.id, SQLERRM;
  END;

  RETURN NEW;
END;
$$;

-- Ensure the trigger is in place on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();