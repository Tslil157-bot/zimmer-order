
-- Allow anyone to upload to credit-card-scans (controlled by app logic / link token)
CREATE POLICY "Anyone can upload cc scans" ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'credit-card-scans');

-- Owners can read files in their own folder (path prefix = owner_id/)
CREATE POLICY "Owners read their cc scans" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'credit-card-scans' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Owners delete their cc scans" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'credit-card-scans' AND (storage.foldername(name))[1] = auth.uid()::text);
