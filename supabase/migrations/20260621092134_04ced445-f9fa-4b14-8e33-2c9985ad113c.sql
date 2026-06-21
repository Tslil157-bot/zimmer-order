ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS standard_fields_config jsonb NOT NULL DEFAULT '{}'::jsonb;

DROP FUNCTION IF EXISTS public.get_public_profile(uuid);

CREATE OR REPLACE FUNCTION public.get_public_profile(_owner_id uuid)
RETURNS TABLE(id uuid, zimmer_name text, owner_name text, cancellation_policy text, regulations text, logo_url text, standard_fields_config jsonb)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT id, zimmer_name, owner_name, cancellation_policy, regulations, logo_url, standard_fields_config
  FROM public.profiles
  WHERE id = _owner_id;
$$;