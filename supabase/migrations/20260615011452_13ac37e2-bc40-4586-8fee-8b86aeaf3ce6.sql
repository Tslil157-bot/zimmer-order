
DROP VIEW IF EXISTS public.public_profiles;

CREATE VIEW public.public_profiles
WITH (security_invoker=on) AS
SELECT id, zimmer_name, owner_name, cancellation_policy, regulations, logo_url
FROM public.profiles;

GRANT SELECT ON public.public_profiles TO anon, authenticated;

CREATE POLICY "Public can read profile basics"
ON public.profiles FOR SELECT
TO anon, authenticated
USING (true);
