-- Document collection for merchant applications.
--
-- Deals stall while documents are collected by email. Instead, Aymen creates a
-- document request for a merchant and a provider checklist. The merchant gets a
-- private link (chosepayments.com/documents#<token>) where they upload each item
-- straight into a private storage bucket. Reminders go out on days 2, 5 and 9
-- while required items are missing. When the merchant submits, Aymen gets one
-- email listing every file, with time-limited download links.
--
-- Only the service role, used by the document-requests edge function, can reach
-- these tables and the bucket. RLS is on with no policies, and the bucket is not
-- public. The link token is not stored: it is the request id signed with
-- DOCUMENT_LINK_SECRET (HMAC-SHA256), so the function can check it and rebuild
-- it for reminders, and nobody can guess another merchant's link.
--
-- status:
--   open       waiting for the merchant
--   submitted  the merchant said everything is uploaded; Aymen was emailed
--   cancelled  closed by Aymen
--   expired    passed expires_at without being submitted

CREATE TABLE IF NOT EXISTS public.document_requests (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at       timestamptz NOT NULL DEFAULT now(),
  merchant_name    text NOT NULL,
  contact_name     text,
  merchant_email   text NOT NULL,
  provider         text,              -- shown to Aymen only, never to the merchant
  checklist        text NOT NULL,     -- template key from _shared/documentChecklists.ts
  items            jsonb NOT NULL,    -- [{ key, label, help, required }]
  note             text,              -- optional message shown to the merchant
  status           text NOT NULL DEFAULT 'open',
  reminders_sent   int  NOT NULL DEFAULT 0,
  last_reminder_at timestamptz,
  submitted_at     timestamptz,
  expires_at       timestamptz NOT NULL DEFAULT now() + interval '30 days',
  purged_at        timestamptz        -- files deleted under the retention rule
);

CREATE TABLE IF NOT EXISTS public.document_uploads (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at   timestamptz NOT NULL DEFAULT now(),
  request_id   uuid NOT NULL REFERENCES public.document_requests (id) ON DELETE CASCADE,
  item_key     text NOT NULL,
  file_name    text NOT NULL,
  content_type text,
  size_bytes   bigint,
  storage_path text NOT NULL UNIQUE,
  status       text NOT NULL DEFAULT 'pending'  -- 'pending' until the upload is confirmed, then 'uploaded'
);

CREATE INDEX IF NOT EXISTS idx_document_requests_open    ON public.document_requests (created_at) WHERE status = 'open';
CREATE INDEX IF NOT EXISTS idx_document_uploads_request  ON public.document_uploads (request_id);

ALTER TABLE public.document_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_uploads  ENABLE ROW LEVEL SECURITY;
-- No policies on purpose: anon and authenticated are denied outright.

-- Private bucket. 15 MB a file; PDFs, images and the usual office formats only.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'merchant-documents',
  'merchant-documents',
  false,
  15728640,
  ARRAY[
    'application/pdf',
    'image/jpeg', 'image/png', 'image/heic', 'image/heif', 'image/webp',
    'text/csv',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
ON CONFLICT (id) DO UPDATE
  SET public = false,
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Daily run at 09:15 UTC: reminders, expiry and the retention purge. The shared
-- secret lives in Vault as 'document_cron_secret' (created outside this
-- migration so it never sits in git) and must match the DOCUMENT_CRON_SECRET
-- function secret.
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_net  WITH SCHEMA extensions;

SELECT cron.unschedule('document-requests-daily')
 WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'document-requests-daily');

SELECT cron.schedule(
  'document-requests-daily',
  '15 9 * * *',
  $$
  SELECT net.http_post(
    url     := 'https://mjnpzwochbtxlzhewvei.supabase.co/functions/v1/document-requests',
    headers := jsonb_build_object(
      'content-type', 'application/json',
      'x-cron-secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'document_cron_secret')
    ),
    body    := '{"action":"daily"}'::jsonb,
    timeout_milliseconds := 120000
  );
  $$
);
