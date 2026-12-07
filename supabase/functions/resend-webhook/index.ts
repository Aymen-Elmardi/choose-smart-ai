// resend-webhook — catches internal lead notifications that Resend did not
// deliver, and makes sure someone hears about them.
//
// Why: from 26 Nov to 7 Dec 2026 every lead notification was silently dropped.
// The lead inbox had bounced once, Resend put it on its suppression list, and
// from then on the send API still returned an id (so the functions recorded
// "sent") while Resend never delivered anything. Delivery outcomes only arrive
// later, as webhook events. This function listens for the bad ones.
//
// What it does for an internal notification (sent from leads@) that bounced,
// was suppressed, failed or was marked as spam:
//   1. records it in public.error_events (kind "lead_email_<event>")
//   2. marks the assessment lead's lead_email_status, when it can find the lead
//   3. emails an alert to LEAD_ALERT_TO with the original lead inside, so the
//      lead itself is not lost. LEAD_ALERT_TO should be a different mailbox
//      from LEAD_INBOX: if the lead inbox is the thing that is broken, an alert
//      sent there would be lost too.
//
// Secrets: RESEND_WEBHOOK_SECRET (whsec_..., from the Resend webhook),
// RESEND_API_KEY, LEAD_ALERT_TO (comma separated). Auto-injected: SUPABASE_URL,
// SUPABASE_SERVICE_ROLE_KEY.

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { adminClient } from "../_shared/rateLimit.ts";

const WATCHED_EVENTS = new Set(["email.bounced", "email.suppressed", "email.failed", "email.complained"]);
const INTERNAL_SENDER = "leads@chosepayments.com";
const ALERT_FROM = "ChosePayments alerts <alerts@chosepayments.com>";
const TOLERANCE_SECONDS = 5 * 60;

const ALERT_TO: string[] = (Deno.env.get("LEAD_ALERT_TO") ?? "hello@chosepayments.com")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ---------------------------------------------------------------------------
// Signature check (Resend signs webhooks with Svix)
// ---------------------------------------------------------------------------

const b64decode = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const b64encode = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf)));

const timingSafeEqual = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

async function verifySignature(req: Request, body: string): Promise<boolean> {
  const secret = Deno.env.get("RESEND_WEBHOOK_SECRET") ?? "";
  const id = req.headers.get("svix-id");
  const timestamp = req.headers.get("svix-timestamp");
  const signatures = req.headers.get("svix-signature");
  if (!secret || !id || !timestamp || !signatures) return false;

  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(age) || age > TOLERANCE_SECONDS) return false;

  const key = await crypto.subtle.importKey(
    "raw",
    b64decode(secret.replace(/^whsec_/, "")),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const expected = b64encode(
    await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${id}.${timestamp}.${body}`)),
  );
  // The header holds space-separated "v1,<base64>" entries (more than one while a secret rotates).
  return signatures.split(" ").some((entry) => timingSafeEqual(entry.split(",")[1] ?? "", expected));
}

// ---------------------------------------------------------------------------
// Resend API
// ---------------------------------------------------------------------------

const resendFetch = (path: string, init: RequestInit = {}) =>
  fetch(`https://api.resend.com${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${(Deno.env.get("RESEND_API_KEY") ?? "").trim()}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

interface SentEmail {
  subject?: string;
  html?: string | null;
  text?: string | null;
  reply_to?: string[] | string | null;
  created_at?: string;
}

async function getOriginal(emailId: string): Promise<SentEmail | null> {
  try {
    const res = await resendFetch(`/emails/${encodeURIComponent(emailId)}`);
    return res.ok ? ((await res.json()) as SentEmail) : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------

const handler = async (req: Request): Promise<Response> => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const body = await req.text();
  if (!(await verifySignature(req, body))) {
    console.warn("[resend-webhook] rejected: bad or missing signature");
    return json({ error: "Invalid signature" }, 401);
  }

  let event: { type?: string; data?: Record<string, unknown> };
  try {
    event = JSON.parse(body);
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const type = String(event.type ?? "");
  const data = event.data ?? {};
  const from = String(data.from ?? "");
  const to = Array.isArray(data.to) ? (data.to as string[]).join(", ") : String(data.to ?? "");
  const emailId = String(data.email_id ?? "");
  const subject = String(data.subject ?? "");

  // Only bad outcomes of internal notifications. Visitor-facing emails
  // (results, confirmations) bounce for ordinary reasons like typos; and the
  // alerts this function sends come from alerts@, so a failed alert cannot
  // trigger another alert.
  if (!WATCHED_EVENTS.has(type) || !from.toLowerCase().includes(INTERNAL_SENDER)) {
    return json({ ignored: true });
  }

  const outcome = type.replace("email.", ""); // bounced | suppressed | failed | complained
  const bounce = data.bounce as { type?: string; subType?: string; message?: string } | undefined;
  const reason = bounce?.message || [bounce?.type, bounce?.subType].filter(Boolean).join(" / ") || "";
  console.error(`[resend-webhook] lead notification ${outcome}: ${emailId} to ${to} ${reason}`);

  const admin = adminClient();
  const original = emailId ? await getOriginal(emailId) : null;

  // 1. Durable record.
  const { error: logError } = await admin.from("error_events").insert({
    kind: `lead_email_${outcome}`,
    message: `Lead notification ${outcome}: "${subject}" to ${to}${reason ? ` (${reason})` : ""}`.slice(0, 1000),
    url: `resend:${emailId}`,
  });
  if (logError) console.error("[resend-webhook] failed to record error_event:", logError);

  // 2. Correct the lead row's status (assessment leads carry their id in the email).
  const leadId = original?.html?.match(/Lead ID \(assessment_leads\)<\/th>\s*<td>([0-9a-f-]{36})</)?.[1];
  if (leadId) {
    const { error: updateError } = await admin
      .from("assessment_leads")
      .update({ lead_email_status: outcome })
      .eq("id", leadId);
    if (updateError) console.error("[resend-webhook] failed to update lead status:", updateError);
  }

  // 3. Alert, with the lead attached so it is not lost.
  const replyTo = Array.isArray(original?.reply_to) ? original?.reply_to : original?.reply_to ? [original.reply_to] : [];
  const what =
    outcome === "suppressed"
      ? `Resend refused to send it because ${to} is on its suppression list (it bounced or was marked as spam before). Every notification to that address is being dropped until the address is fixed and removed from Resend → Suppressions.`
      : outcome === "bounced"
        ? `The receiving mail server rejected it${reason ? `: ${reason}` : ""}. Resend will now block further emails to ${to}.`
        : outcome === "complained"
          ? `It was marked as spam in ${to}. Resend will now block further emails to that address.`
          : `Resend could not send it${reason ? `: ${reason}` : ""}.`;

  const html = `
    <div style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;max-width:700px;margin:0 auto;padding:20px;color:#333">
      <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:14px 16px">
        <p style="margin:0 0 8px"><strong>A lead notification was not delivered (${escapeHtml(outcome)}).</strong></p>
        <p style="margin:0 0 8px">${escapeHtml(what)}</p>
        <p style="margin:0">To: ${escapeHtml(to)}<br>Subject: ${escapeHtml(subject)}<br>Resend email id: ${escapeHtml(emailId)}</p>
      </div>
      <p>The original notification is below${replyTo.length ? ", and replying to this email goes to the lead" : ""}. Fix: point <code>LEAD_INBOX</code> in Supabase at a working address, or fix that mailbox and remove it from Resend → Suppressions.</p>
      <hr>
      ${original?.html ?? `<pre>${escapeHtml(original?.text ?? "(original content could not be fetched from Resend)")}</pre>`}
    </div>`;

  const res = await resendFetch("/emails", {
    method: "POST",
    headers: { "Idempotency-Key": `lead-alert-${emailId || crypto.randomUUID()}` },
    body: JSON.stringify({
      from: ALERT_FROM,
      to: ALERT_TO,
      ...(replyTo.length ? { reply_to: replyTo } : {}),
      subject: `⚠ Lead email ${outcome}: ${subject}`.slice(0, 250),
      html,
    }),
  });
  if (!res.ok) {
    console.error("[resend-webhook] alert email failed:", res.status, await res.text());
    // A non-2xx makes Resend retry the webhook later, which retries the alert.
    return json({ error: "Alert failed" }, 500);
  }

  return json({ alerted: true, outcome, leadId: leadId ?? null });
};

serve(handler);
