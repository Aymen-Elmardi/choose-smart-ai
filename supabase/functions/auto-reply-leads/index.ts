// Hourly first reply to new leads.
//
// Called by pg_cron every hour (see migration 20261208120000_lead_auto_reply).
// Picks up assessment leads and contact form messages with
// auto_reply_status = 'pending', groups them by email address so someone who
// did both gets one reply, asks Claude to write a short personal reply in the
// style of the replies Aymen approved, and sends it from his address with a
// copy to the same address. Anything that needs a human goes to Aymen as a
// draft instead.
//
// Secrets:
//   AUTO_REPLY_CRON_SECRET  shared with the cron job (Vault: auto_reply_cron_secret)
//   AUTO_REPLY_MODE         off | draft | send   (default off)
//                             draft: every reply goes to Aymen as a draft, nothing to leads
//   AUTO_REPLY_FROM         default "Aymen Elmardi <aymen.elmardi@chosepayments.com>"
//   ANTHROPIC_API_KEY, RESEND_API_KEY, LEAD_INBOX
//
// POST {} runs it. POST {"dryRun": true, "emails": ["a@b.com"]} writes replies
// for those addresses whatever their status, and returns them without sending
// anything or changing any row.

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Anthropic from "npm:@anthropic-ai/sdk@1.17.0";
import { adminClient } from "../_shared/rateLimit.ts";
import { LEAD_INBOX } from "../_shared/leadInbox.ts";
import { BOOKING_URL, OUTPUT_SCHEMA, SIGNATURE, SYSTEM_PROMPT } from "./prompt.ts";

const MODEL = "claude-opus-5-5";
const MAX_LEADS_PER_RUN = 5;
const MAX_ATTEMPTS = 3;
// Give a visitor a few minutes to send a contact message after the assessment,
// so both land in one reply.
const MIN_AGE_MINUTES = 10;

const CRON_SECRET = Deno.env.get("AUTO_REPLY_CRON_SECRET") ?? "";
const MODE = (Deno.env.get("AUTO_REPLY_MODE") ?? "off").trim().toLowerCase();
const FROM = Deno.env.get("AUTO_REPLY_FROM") ?? "Aymen Elmardi <aymen.elmardi@chosepayments.com>";
const OWNER = LEAD_INBOX[0];
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";

type Table = "assessment_leads" | "contact_submissions";

interface Row {
  table: Table;
  id: string;
  created_at: string;
  email: string;
  name: string;
  auto_reply_attempts: number;
  data: Record<string, unknown>;
}

interface Reply {
  decision: "send" | "review" | "skip";
  reason: string;
  subject: string;
  body: string;
}

interface Outcome {
  email: string;
  rows: string[];
  status: string;
  note: string;
  subject?: string;
  body?: string;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body, null, 2), { status, headers: { "content-type": "application/json" } });

function sameSecret(a: string, b: string): boolean {
  if (!a || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// ---------------------------------------------------------------- loading

async function loadRows(admin: ReturnType<typeof adminClient>, emails: string[] | null): Promise<Row[]> {
  const cutoff = new Date(Date.now() - MIN_AGE_MINUTES * 60_000).toISOString();

  let a = admin
    .from("assessment_leads")
    .select("id, created_at, full_name, email, market, segment, answers, recommendation, auto_reply_attempts")
    .order("created_at", { ascending: true })
    .limit(50);
  let c = admin
    .from("contact_submissions")
    .select("id, created_at, type, name, email, business_name, message, landing_page, auto_reply_attempts")
    .order("created_at", { ascending: true })
    .limit(50);

  if (emails) {
    a = a.in("email", emails);
    c = c.in("email", emails);
  } else {
    a = a.eq("auto_reply_status", "pending").lte("created_at", cutoff);
    c = c.eq("auto_reply_status", "pending").lte("created_at", cutoff);
  }

  const [ar, cr] = await Promise.all([a, c]);
  if (ar.error) throw new Error(`assessment_leads: ${ar.error.message}`);
  if (cr.error) throw new Error(`contact_submissions: ${cr.error.message}`);

  const rows: Row[] = [];
  for (const r of ar.data ?? []) {
    rows.push({
      table: "assessment_leads", id: r.id, created_at: r.created_at, email: r.email, name: r.full_name,
      auto_reply_attempts: r.auto_reply_attempts ?? 0, data: r,
    });
  }
  for (const r of cr.data ?? []) {
    rows.push({
      table: "contact_submissions", id: r.id, created_at: r.created_at, email: r.email, name: r.name,
      auto_reply_attempts: r.auto_reply_attempts ?? 0, data: r,
    });
  }
  return rows;
}

function groupByEmail(rows: Row[]): Map<string, Row[]> {
  const groups = new Map<string, Row[]>();
  for (const r of rows) {
    const key = r.email.trim().toLowerCase();
    groups.set(key, [...(groups.get(key) ?? []), r]);
  }
  return groups;
}

async function alreadyReplied(admin: ReturnType<typeof adminClient>, email: string): Promise<boolean> {
  const [a, c] = await Promise.all([
    admin.from("assessment_leads").select("id", { count: "exact", head: true })
      .ilike("email", email).in("auto_reply_status", ["sent", "review"]),
    admin.from("contact_submissions").select("id", { count: "exact", head: true })
      .ilike("email", email).in("auto_reply_status", ["sent", "review"]),
  ]);
  return (a.count ?? 0) + (c.count ?? 0) > 0;
}

// Rules that need no model: newsletter signups, our own team, obvious tests.
function ruleSkip(email: string, rows: Row[]): string | null {
  if (rows.every((r) => r.table === "contact_submissions" && r.data.type === "newsletter")) {
    return "Newsletter signup, not a lead";
  }
  const domain = email.split("@")[1] ?? "";
  if (domain === "chosepayments.com" || LEAD_INBOX.includes(email)) return "Internal address";
  if (rows.some((r) => /\btest\b/i.test(r.name ?? ""))) return "Name says it is a test";
  return null;
}

// ---------------------------------------------------------------- Claude

// Only the fields a reply can use. Empty answers are dropped so the model is not
// tempted to comment on them.
function leadContext(rows: Row[]): string {
  const compact = (o: Record<string, unknown>) =>
    Object.fromEntries(
      Object.entries(o).filter(([, v]) => v !== "" && v !== null && !(Array.isArray(v) && v.length === 0)),
    );
  const parts: unknown[] = [];
  for (const r of rows) {
    if (r.table === "assessment_leads") {
      const answers = (r.data.answers as { raw?: Record<string, unknown> } | null)?.raw ?? {};
      const rec = (r.data.recommendation ?? {}) as Record<string, unknown>;
      const best = rec.bestMatch as { name?: string; description?: string; reasons?: string[] } | undefined;
      const alts = (rec.acceptable as Array<{ name?: string }> | undefined) ?? [];
      parts.push({
        kind: "assessment",
        name: r.name,
        market: r.data.market,
        answers: compact(answers),
        best_match: best ? { name: best.name, description: best.description, reasons: best.reasons } : null,
        alternatives: alts.map((x) => x.name).filter(Boolean).slice(0, 3),
        reserve_probability: rec.reserveProbability,
      });
    } else if (r.data.type !== "newsletter") {
      parts.push({
        kind: "contact_message",
        name: r.name,
        business_name: r.data.business_name,
        message: r.data.message,
        page: r.data.landing_page,
      });
    }
  }
  return `<lead>\n${JSON.stringify(parts, null, 2)}\n</lead>\n\nWrite the reply to this lead.`;
}

const anthropic = new Anthropic();

async function draftReply(rows: Row[]): Promise<Reply> {
  const response = await anthropic.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    // If a safety classifier declines, the API reruns the request on a fallback model.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: { type: "json_schema", schema: OUTPUT_SCHEMA } },
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: leadContext(rows) }],
  });

  if (response.stop_reason === "refusal") {
    return { decision: "review", reason: "The model declined to write this reply", subject: "", body: "" };
  }
  if (response.stop_reason === "max_tokens") throw new Error("Reply was cut off (max_tokens)");

  const text = response.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
  const reply = JSON.parse(text) as Reply;
  reply.subject = reply.subject.trim();
  reply.body = reply.body.trim();
  return reply;
}

// Checks the code can make. A reply that fails one goes to Aymen as a draft.
function problems(reply: Reply): string[] {
  const out: string[] = [];
  const words = reply.body.split(/\s+/).filter(Boolean).length;
  if (!reply.subject) out.push("no subject");
  if (!reply.body.includes(BOOKING_URL)) out.push("booking link missing");
  if (!reply.body.endsWith(SIGNATURE)) out.push("signature missing");
  if (words < 60 || words > 320) out.push(`${words} words`);
  if (/guarantee/i.test(reply.body)) out.push('says "guarantee"');
  if (/\*\*|^#|<[a-z]+[ >]/im.test(reply.body)) out.push("formatting marks in the body");
  return out;
}

// ---------------------------------------------------------------- email

async function resend(payload: Record<string, unknown>, idempotencyKey: string): Promise<string> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body?.id) throw new Error(`Resend ${res.status}: ${JSON.stringify(body).slice(0, 300)}`);
  return body.id as string;
}

function sendToLead(email: string, reply: Reply, key: string) {
  return resend(
    { from: FROM, to: [email], bcc: [OWNER], reply_to: OWNER, subject: reply.subject, text: reply.body },
    `auto-reply-${key}`,
  );
}

function sendDraftToOwner(email: string, rows: Row[], reply: Reply, why: string, key: string) {
  const text = [
    `Not sent to ${email}: ${why}`,
    "",
    "Read it, change what you need, and send it yourself from aymen.elmardi@chosepayments.com.",
    "",
    `To: ${email}`,
    `Subject: ${reply.subject || "(none)"}`,
    "",
    reply.body || "(no draft)",
  ].join("\n");
  return resend(
    {
      from: "ChosePayments auto-reply <alerts@chosepayments.com>",
      to: [OWNER],
      reply_to: email,
      subject: `[Review] Reply to ${rows[0].name || email}`,
      text,
    },
    `auto-reply-review-${key}`,
  );
}

// ---------------------------------------------------------------- run

async function claim(admin: ReturnType<typeof adminClient>, rows: Row[]): Promise<Row[]> {
  const claimed: Row[] = [];
  for (const r of rows) {
    const { data } = await admin.from(r.table).update({ auto_reply_status: "processing" })
      .eq("id", r.id).eq("auto_reply_status", "pending").select("id");
    if (data && data.length) claimed.push(r);
  }
  return claimed;
}

async function finish(admin: ReturnType<typeof adminClient>, rows: Row[], fields: Record<string, unknown>) {
  for (const r of rows) await admin.from(r.table).update(fields).eq("id", r.id);
}

async function handle(admin: ReturnType<typeof adminClient>, email: string, rows: Row[], dryRun: boolean): Promise<Outcome> {
  const ids = rows.map((r) => `${r.table}:${r.id}`);
  const key = rows[0].id;

  const skip = ruleSkip(email, rows) ?? (!dryRun && (await alreadyReplied(admin, email)) ? "Already replied to this address" : null);
  if (skip) {
    if (!dryRun) await finish(admin, rows, { auto_reply_status: "skipped", auto_reply_note: skip });
    return { email, rows: ids, status: "skipped", note: skip };
  }

  if (!dryRun) {
    rows = await claim(admin, rows);
    if (!rows.length) return { email, rows: ids, status: "skipped", note: "Claimed by another run" };
  }

  try {
    const reply = await draftReply(rows);
    const issues = reply.decision === "send" ? problems(reply) : [];
    const status = reply.decision === "skip" ? "skipped"
      : reply.decision === "review" || issues.length || MODE === "draft" ? "review"
      : "sent";
    const note = issues.length ? `Failed checks: ${issues.join(", ")}` : MODE === "draft" && status === "review" && reply.decision === "send" ? "Draft mode" : reply.reason;

    if (dryRun) return { email, rows: ids, status: `would be ${status}`, note, subject: reply.subject, body: reply.body };

    let emailId: string | null = null;
    if (status === "sent") emailId = await sendToLead(email, reply, key);
    if (status === "review") emailId = await sendDraftToOwner(email, rows, reply, note, key);

    await finish(admin, rows, {
      auto_reply_status: status,
      auto_reply_note: note,
      auto_reply_email_id: emailId,
      auto_replied_at: status === "skipped" ? null : new Date().toISOString(),
      auto_reply_subject: reply.subject || null,
      auto_reply_body: reply.body || null,
    });
    return { email, rows: ids, status, note, subject: reply.subject };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error(`auto-reply ${email}: ${message}`);
    if (dryRun) return { email, rows: ids, status: "error", note: message };
    for (const r of rows) {
      const attempts = r.auto_reply_attempts + 1;
      await admin.from(r.table).update({
        auto_reply_status: attempts >= MAX_ATTEMPTS ? "failed" : "pending",
        auto_reply_attempts: attempts,
        auto_reply_note: message.slice(0, 500),
      }).eq("id", r.id);
    }
    await admin.from("error_events").insert({
      kind: "auto_reply_error",
      message: `${email}: ${message}`.slice(0, 1000),
      url: "auto-reply-leads",
    });
    return { email, rows: ids, status: "error", note: message };
  }
}

serve(async (req: Request): Promise<Response> => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!CRON_SECRET) return json({ error: "AUTO_REPLY_CRON_SECRET is not set" }, 500);
  if (!sameSecret(req.headers.get("x-cron-secret") ?? "", CRON_SECRET)) return json({ error: "Unauthorized" }, 401);

  const input = (await req.json().catch(() => ({}))) as { dryRun?: boolean; emails?: string[] };
  const dryRun = input.dryRun === true;
  const emails = dryRun && Array.isArray(input.emails) ? input.emails.map((e) => String(e).trim()).filter(Boolean) : null;

  if (!dryRun && MODE === "off") return json({ mode: MODE, message: "Auto-reply is off (AUTO_REPLY_MODE)" });

  const admin = adminClient();
  const groups = [...groupByEmail(await loadRows(admin, emails)).entries()].slice(0, MAX_LEADS_PER_RUN);

  const results: Outcome[] = [];
  for (const [email, rows] of groups) results.push(await handle(admin, email, rows, dryRun));

  return json({ mode: MODE, dryRun, handled: results.length, results });
});
