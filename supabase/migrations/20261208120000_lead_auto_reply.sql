-- Automatic first replies to new leads.
--
-- auto-reply-leads runs every hour. It picks up assessment leads and contact
-- form messages that have not had a reply, asks Claude to write a short
-- personal reply in the style of the replies Aymen approved on 7 Dec 2026, and
-- sends it from aymen.elmardi@chosepayments.com with a copy to the same address.
-- These columns record what happened to each row, so no lead is replied to twice
-- and every reply sent can be read back later.
--
-- auto_reply_status:
--   pending     not looked at yet
--   processing  claimed by a run (a row stuck here means a run crashed mid-way)
--   sent        reply sent to the lead
--   review      a draft went to Aymen instead, because it needs a human
--   skipped     no reply on purpose (test, internal, newsletter, spam, duplicate)
--   failed      gave up after repeated errors

ALTER TABLE public.assessment_leads
  ADD COLUMN IF NOT EXISTS auto_reply_status   text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS auto_reply_note     text,
  ADD COLUMN IF NOT EXISTS auto_reply_attempts int  NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS auto_reply_email_id text,
  ADD COLUMN IF NOT EXISTS auto_replied_at     timestamptz,
  ADD COLUMN IF NOT EXISTS auto_reply_subject  text,
  ADD COLUMN IF NOT EXISTS auto_reply_body     text;

ALTER TABLE public.contact_submissions
  ADD COLUMN IF NOT EXISTS auto_reply_status   text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS auto_reply_note     text,
  ADD COLUMN IF NOT EXISTS auto_reply_attempts int  NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS auto_reply_email_id text,
  ADD COLUMN IF NOT EXISTS auto_replied_at     timestamptz,
  ADD COLUMN IF NOT EXISTS auto_reply_subject  text,
  ADD COLUMN IF NOT EXISTS auto_reply_body     text;

-- Everything already in the tables predates the agent. Those leads were (or are
-- being) answered by hand, so the agent must never pick them up.
UPDATE public.assessment_leads
   SET auto_reply_status = 'skipped', auto_reply_note = 'Before auto-reply was switched on'
 WHERE auto_reply_status = 'pending';
UPDATE public.contact_submissions
   SET auto_reply_status = 'skipped', auto_reply_note = 'Before auto-reply was switched on'
 WHERE auto_reply_status = 'pending';

CREATE INDEX IF NOT EXISTS idx_assessment_leads_auto_reply
  ON public.assessment_leads (created_at) WHERE auto_reply_status = 'pending';
CREATE INDEX IF NOT EXISTS idx_contact_submissions_auto_reply
  ON public.contact_submissions (created_at) WHERE auto_reply_status = 'pending';

-- Hourly schedule. pg_cron fires the job; pg_net makes the HTTP call. The shared
-- secret the function checks lives in Vault as 'auto_reply_cron_secret' (created
-- outside this migration so it never sits in git) and must match the
-- AUTO_REPLY_CRON_SECRET function secret.
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_net  WITH SCHEMA extensions;

SELECT cron.unschedule('auto-reply-leads-hourly')
 WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'auto-reply-leads-hourly');

SELECT cron.schedule(
  'auto-reply-leads-hourly',
  '7 * * * *',
  $$
  SELECT net.http_post(
    url     := 'https://mjnpzwochbtxlzhewvei.supabase.co/functions/v1/auto-reply-leads',
    headers := jsonb_build_object(
      'content-type', 'application/json',
      'x-cron-secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'auto_reply_cron_secret')
    ),
    body    := '{}'::jsonb,
    timeout_milliseconds := 300000
  );
  $$
);
