
CREATE OR REPLACE VIEW public.public_profiles
WITH (security_invoker=off) AS
SELECT id, zimmer_name, owner_name, cancellation_policy, regulations, logo_url
FROM public.profiles;

GRANT SELECT ON public.public_profiles TO anon, authenticated;
