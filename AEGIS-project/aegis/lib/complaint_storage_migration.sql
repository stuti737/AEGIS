-- Additive migration for complaint payloads and private evidence objects.
-- Apply after schema.sql and auth_profile_trigger.sql. No existing rows are dropped.

ALTER TABLE public.complaints
  ADD COLUMN IF NOT EXISTS case_payload JSONB NOT NULL DEFAULT '{}'::jsonb;

-- Evidence in this prototype is stored in a private Supabase Storage bucket.
-- The application does not perform client-side AES encryption, so do not
-- require or claim an AES IV for these objects.
ALTER TABLE public.proof_vault
  ALTER COLUMN aes256_iv DROP NOT NULL,
  ALTER COLUMN s3_encrypted_uri DROP NOT NULL,
  ALTER COLUMN c2pa_status SET DEFAULT 'unverified',
  ALTER COLUMN verification_engine SET DEFAULT 'Not verified',
  ADD COLUMN IF NOT EXISTS storage_path TEXT;

INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('aegis-evidence', 'aegis-evidence', FALSE, 10485760)
ON CONFLICT (id) DO UPDATE SET public = FALSE;

DROP POLICY IF EXISTS "Reporter can attach evidence to own complaint" ON public.proof_vault;
CREATE POLICY "Reporter can attach evidence to own complaint"
  ON public.proof_vault FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.complaints c
      WHERE c.id = proof_vault.complaint_id
        AND c.reporter_id IN (
          SELECT u.id FROM public.users u WHERE u.auth_id = auth.uid()
        )
    )
  );

DROP POLICY IF EXISTS "AEGIS evidence objects are private to visible cases" ON storage.objects;
CREATE POLICY "AEGIS evidence objects are private to visible cases"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'aegis-evidence'
    AND EXISTS (
      SELECT 1 FROM public.proof_vault pv
      WHERE pv.storage_path = storage.objects.name
    )
  );

DROP POLICY IF EXISTS "Reporters upload evidence to own cases" ON storage.objects;
CREATE POLICY "Reporters upload evidence to own cases"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'aegis-evidence'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND EXISTS (
      SELECT 1 FROM public.complaints c
      WHERE c.id = (storage.foldername(name))[2]
        AND c.reporter_id IN (
          SELECT u.id FROM public.users u WHERE u.auth_id = auth.uid()
        )
    )
  );
