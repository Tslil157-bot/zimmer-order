
DROP POLICY IF EXISTS "Public can read profile basics" ON public.profiles;
DROP VIEW IF EXISTS public.public_profiles;

CREATE OR REPLACE FUNCTION public.get_public_profile(_owner_id uuid)
RETURNS TABLE (
  id uuid,
  zimmer_name text,
  owner_name text,
  cancellation_policy text,
  regulations text,
  logo_url text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id, zimmer_name, owner_name, cancellation_policy, regulations, logo_url
  FROM public.profiles
  WHERE id = _owner_id;
$$;

GRANT EXECUTE ON FUNCTION public.get_public_profile(uuid) TO anon, authenticated;
