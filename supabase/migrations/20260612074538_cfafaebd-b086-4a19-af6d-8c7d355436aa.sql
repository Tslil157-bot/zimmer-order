
-- Profiles table for zimmer owners
CREATE TABLE public.profiles (
  id UUID NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  zimmer_name TEXT,
  owner_name TEXT,
  phone TEXT,
  email TEXT,
  cancellation_policy TEXT DEFAULT 'ביטול עד 14 יום לפני מועד האירוח - החזר מלא. ביטול 7-14 יום - חיוב 50%. ביטול פחות מ-7 ימים - חיוב מלא.',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- Custom form fields per owner
CREATE TABLE public.form_fields (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  field_type TEXT NOT NULL DEFAULT 'text', -- text, number, textarea, checkbox
  required BOOLEAN NOT NULL DEFAULT false,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.form_fields TO authenticated;
GRANT SELECT ON public.form_fields TO anon;
GRANT ALL ON public.form_fields TO service_role;

ALTER TABLE public.form_fields ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage their fields" ON public.form_fields FOR ALL TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Public can read fields via link" ON public.form_fields FOR SELECT TO anon USING (true);

-- Booking share links
CREATE TABLE public.booking_links (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(16), 'hex'),
  label TEXT,
  expires_at TIMESTAMPTZ,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.booking_links TO authenticated;
GRANT SELECT ON public.booking_links TO anon;
GRANT ALL ON public.booking_links TO service_role;

ALTER TABLE public.booking_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage their links" ON public.booking_links FOR ALL TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Public read active links" ON public.booking_links FOR SELECT TO anon USING (active = true);

-- Bookings (completed forms)
CREATE TABLE public.bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  link_id UUID REFERENCES public.booking_links(id) ON DELETE SET NULL,
  guest_name TEXT NOT NULL,
  guest_id_number TEXT NOT NULL,
  guest_phone TEXT NOT NULL,
  guest_email TEXT NOT NULL,
  guest_address TEXT,
  checkin_date DATE NOT NULL,
  checkout_date DATE NOT NULL,
  num_guests INTEGER NOT NULL DEFAULT 1,
  custom_data JSONB DEFAULT '{}'::jsonb,
  cc_last4 TEXT NOT NULL,
  cc_holder_name TEXT,
  cc_scan_path TEXT,
  signature_data_url TEXT NOT NULL,
  policy_accepted BOOLEAN NOT NULL DEFAULT false,
  cancellation_policy_snapshot TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, UPDATE, DELETE ON public.bookings TO authenticated;
GRANT INSERT ON public.bookings TO anon;
GRANT INSERT, SELECT ON public.bookings TO authenticated;
GRANT ALL ON public.bookings TO service_role;

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners view their bookings" ON public.bookings FOR SELECT TO authenticated USING (auth.uid() = owner_id);
CREATE POLICY "Owners delete their bookings" ON public.bookings FOR DELETE TO authenticated USING (auth.uid() = owner_id);
CREATE POLICY "Public can create bookings via valid link" ON public.bookings FOR INSERT TO anon
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.booking_links bl
      WHERE bl.id = link_id AND bl.owner_id = bookings.owner_id AND bl.active = true
        AND (bl.expires_at IS NULL OR bl.expires_at > now())
    )
  );
CREATE POLICY "Authed can create bookings via valid link" ON public.bookings FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.booking_links bl
      WHERE bl.id = link_id AND bl.owner_id = bookings.owner_id AND bl.active = true
        AND (bl.expires_at IS NULL OR bl.expires_at > now())
    )
  );

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, owner_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- updated_at trigger for profiles
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER profiles_touch_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
