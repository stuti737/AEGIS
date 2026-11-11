-- Allow the auth profile trigger to create safe student profiles for
-- Supabase anonymous users. Apply after auth_profile_trigger.sql.
CREATE OR REPLACE FUNCTION public.handle_new_aegis_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.users (
    id, auth_id, full_name, email, role, department, designation, institution, sso_provider
  ) VALUES (
    NEW.id,
    NEW.id,
    COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''),
      CASE WHEN NEW.is_anonymous THEN 'Anonymous Complainant'
           ELSE split_part(COALESCE(NEW.email, ''), '@', 1) END),
    COALESCE(NEW.email, 'anonymous+' || NEW.id::text || '@anonymous.invalid'),
    'student'::public.role_type,
    COALESCE(NEW.raw_user_meta_data ->> 'department', 'General Campus'),
    'Institutional Complainant',
    'Crestview Institute of Higher Education',
    CASE WHEN NEW.is_anonymous THEN 'Supabase Anonymous Session' ELSE 'Supabase Email/Password' END
  )
  ON CONFLICT (auth_id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Recreate the trigger in case the earlier setup differed.
DROP TRIGGER IF EXISTS on_auth_user_created_aegis ON auth.users;
CREATE TRIGGER on_auth_user_created_aegis
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_aegis_user();
