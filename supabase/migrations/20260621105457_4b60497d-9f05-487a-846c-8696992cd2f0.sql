ALTER TABLE public.form_fields
  ADD COLUMN IF NOT EXISTS field_group text NOT NULL DEFAULT 'extra';

ALTER TABLE public.form_fields
  DROP CONSTRAINT IF EXISTS form_fields_field_group_check;

ALTER TABLE public.form_fields
  ADD CONSTRAINT form_fields_field_group_check
  CHECK (field_group IN ('personal','stay','credit','extra'));