UPDATE public.bookings SET signature_data_url = '' WHERE signature_data_url IS NULL;
UPDATE public.bookings SET policy_accepted = false WHERE policy_accepted IS NULL;
ALTER TABLE public.bookings
  ALTER COLUMN signature_data_url SET NOT NULL,
  ALTER COLUMN policy_accepted SET NOT NULL;