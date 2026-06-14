
-- 1. Profile fields
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS logo_url text,
  ADD COLUMN IF NOT EXISTS regulations text;

-- 2. Booking status
DO $$ BEGIN
  CREATE TYPE public.booking_status AS ENUM ('waiting','signed','confirmed','cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS status public.booking_status NOT NULL DEFAULT 'signed';

-- Allow owners to update their bookings (status changes)
DROP POLICY IF EXISTS "Owners update their bookings" ON public.bookings;
CREATE POLICY "Owners update their bookings" ON public.bookings
  FOR UPDATE TO authenticated
  USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- 3. Auto-create one permanent booking_link per new profile
CREATE OR REPLACE FUNCTION public.create_default_booking_link()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.booking_links (owner_id, label)
  VALUES (NEW.id, 'הטופס שלי');
  RETURN NEW;
END; $$;

DROP TRIGGER IF EXISTS profiles_create_default_link ON public.profiles;
CREATE TRIGGER profiles_create_default_link
  AFTER INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.create_default_booking_link();

-- Backfill: any existing owner without a link gets one
INSERT INTO public.booking_links (owner_id, label)
SELECT p.id, 'הטופס שלי'
FROM public.profiles p
WHERE NOT EXISTS (SELECT 1 FROM public.booking_links bl WHERE bl.owner_id = p.id);

-- 4. Storage policies for logos bucket
DROP POLICY IF EXISTS "Owners manage own logos" ON storage.objects;
CREATE POLICY "Owners manage own logos" ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'zimmer-logos' AND auth.uid()::text = (storage.foldername(name))[1])
  WITH CHECK (bucket_id = 'zimmer-logos' AND auth.uid()::text = (storage.foldername(name))[1]);

DROP POLICY IF EXISTS "Public read logos" ON storage.objects;
CREATE POLICY "Public read logos" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'zimmer-logos');
