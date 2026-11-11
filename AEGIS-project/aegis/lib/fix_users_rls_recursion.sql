-- Fix recursive evaluation in the users table's Director read policy.
-- Apply in Supabase SQL Editor after schema.sql.

CREATE OR REPLACE FUNCTION public.is_current_user_director()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.users AS u
    WHERE u.auth_id = auth.uid()
      AND u.role = 'director'::public.role_type
  );
$$;

REVOKE ALL ON FUNCTION public.is_current_user_director() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_current_user_director() TO authenticated;

DROP POLICY IF EXISTS "Directors can view all user profiles" ON public.users;
CREATE POLICY "Directors can view all user profiles"
  ON public.users FOR SELECT
  USING (public.is_current_user_director());
