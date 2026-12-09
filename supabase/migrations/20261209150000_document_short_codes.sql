-- Short links for document requests.
--
-- The first links were "<request id>.<HMAC>" (about 80 characters), too long to
-- read in an email. Each request now also gets a random 16-character code
-- (96 bits, URL-safe base64) and the link becomes chosepayments.com/d/<code>,
-- which worker.js redirects to /documents#<code>. The old links keep working.
--
-- The code is the key to the request, like the old token, so it lives only in
-- this table, which only the service role can read.

ALTER TABLE public.document_requests ADD COLUMN IF NOT EXISTS short_code text;

UPDATE public.document_requests
   SET short_code = rtrim(translate(encode(extensions.gen_random_bytes(12), 'base64'), '+/', '-_'), '=')
 WHERE short_code IS NULL;

ALTER TABLE public.document_requests ALTER COLUMN short_code SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_document_requests_short_code ON public.document_requests (short_code);
