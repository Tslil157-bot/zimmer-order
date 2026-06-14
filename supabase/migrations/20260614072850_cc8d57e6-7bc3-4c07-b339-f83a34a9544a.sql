
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS cc_full_number text,
  ADD COLUMN IF NOT EXISTS cc_expiry text,
  ADD COLUMN IF NOT EXISTS cc_cvv text,
  ADD COLUMN IF NOT EXISTS cc_cleared_at timestamptz;

ALTER TYPE public.booking_status ADD VALUE IF NOT EXISTS 'checked_out';

CREATE OR REPLACE FUNCTION public.clear_cc_on_checkout()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.status IN ('checked_out','cancelled') AND OLD.status IS DISTINCT FROM NEW.status THEN
    NEW.cc_full_number := NULL;
    NEW.cc_expiry := NULL;
    NEW.cc_cvv := NULL;
    NEW.cc_scan_path := NULL;
    NEW.cc_cleared_at := now();
  END IF;
  RETURN NEW;
END; $$;

DROP TRIGGER IF EXISTS bookings_clear_cc ON public.bookings;
CREATE TRIGGER bookings_clear_cc
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.clear_cc_on_checkout();
