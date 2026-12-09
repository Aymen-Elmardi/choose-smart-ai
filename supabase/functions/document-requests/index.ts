// Document collection for merchant applications.
//
// One function, three kinds of caller:
//
//   Merchant (browser, chosepayments.com/documents#<token>):
//     view      what is needed and what has been uploaded
//     upload    a signed URL to upload one file straight into private storage
//     confirm   record that the upload finished
//     remove    delete a file uploaded by mistake
//     submit    "everything is uploaded": Aymen is emailed every file
//
//   Aymen (browser, chosepayments.com/ops/documents, with DOCUMENT_ADMIN_KEY):
//     templates the checklists to choose from
//     create    a request for a merchant, optionally emailing them the link
//     list      recent requests and how far each one has got
//     cancel    close a request
//
//   pg_cron (daily, with DOCUMENT_CRON_SECRET; see migration 20261209120000):
//     daily     reminders on days 2, 5 and 9, expiry, and the retention purge
//
// The merchant's link is chosepayments.com/d/<short code>: a random 16-character
// code stored on the request (migration 20261209150000), which worker.js turns
// into /documents#<code>. Links sent before that were
// "<request id>.<HMAC-SHA256 of the id with DOCUMENT_LINK_SECRET>"; they still work.
//
// Secrets:
//   DOCUMENT_LINK_SECRET      signs merchant links (long random string)
//   DOCUMENT_ADMIN_KEY        Aymen's key for the ops page (long random string)
//   DOCUMENT_CRON_SECRET      shared with the cron job (Vault: document_cron_secret)
//   DOCUMENT_REMINDERS        off | on   (default off: nothing is sent to merchants by the daily run)
//   DOCUMENT_RETENTION_DAYS   days to keep files after a request closes (default 90)
//   DOCUMENT_FROM             default "Aymen Elmardi <aymen.elmardi@chosepayments.com>"
//   SITE_URL                  default https://chosepayments.com
//   RESEND_API_KEY, LEAD_INBOX

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { corsHeaders, isAllowedOrigin } from "../_shared/cors.ts";
import { adminClient, checkRateLimit, getClientIp } from "../_shared/rateLimit.ts";
import { LEAD_INBOX } from "../_shared/leadInbox.ts";
import { CHECKLISTS, checklistByKey, type ChecklistItem } from "../_shared/documentChecklists.ts";

const BUCKET = "merchant-documents";
const MAX_FILE_BYTES = 15 * 1024 * 1024;
const MAX_FILES_PER_REQUEST = 60;
const REMINDER_DAYS = [2, 5, 9];
const DOWNLOAD_LINK_SECONDS = 7 * 24 * 3600;
const ALLOWED_TYPES = new Set([
  "application/pdf",
  "image/jpeg", "image/png", "image/heic", "image/heif", "image/webp",
  "text/csv",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const env = (k: string, d = "") => (Deno.env.get(k) ?? d).trim();
const LINK_SECRET = env("DOCUMENT_LINK_SECRET");
const ADMIN_KEY = env("DOCUMENT_ADMIN_KEY");
const CRON_SECRET = env("DOCUMENT_CRON_SECRET");
const REMINDERS_ON = env("DOCUMENT_REMINDERS", "off").toLowerCase() === "on";
const RETENTION_DAYS = Math.max(7, Number(env("DOCUMENT_RETENTION_DAYS", "90")) || 90);
const FROM = env("DOCUMENT_FROM", "Aymen Elmardi <aymen.elmardi@chosepayments.com>");
const SITE_URL = env("SITE_URL", "https://chosepayments.com").replace(/\/+$/, "");
const RESEND_API_KEY = env("RESEND_API_KEY");
const OWNER = LEAD_INBOX[0];

type Admin = ReturnType<typeof adminClient>;

interface RequestRow {
  id: string;
  created_at: string;
  merchant_name: string;
  contact_name: string | null;
  merchant_email: string;
  provider: string | null;
  checklist: string;
  items: ChecklistItem[];
  note: string | null;
  status: string;
  reminders_sent: number;
  last_reminder_at: string | null;
  submitted_at: string | null;
  expires_at: string;
  purged_at: string | null;
  short_code: string;
}

interface UploadRow {
  id: string;
  created_at: string;
  request_id: string;
  item_key: string;
  file_name: string;
  content_type: string | null;
  size_bytes: number | null;
  storage_path: string;
  status: string;
}

class Fail extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// ---------------------------------------------------------------- helpers

function sameSecret(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const b64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function sign(id: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(LINK_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`document-request:${id}`));
  return b64url(new Uint8Array(mac));
}

// The link in emails: chosepayments.com/d/<code>. worker.js redirects it to
// /documents#<code>, so the code ends up in the fragment, out of server logs.
const linkFor = (r: Pick<RequestRow, "short_code">) => `${SITE_URL}/d/${r.short_code}`;

/** A random 16-character URL-safe code (96 bits). */
const newShortCode = () => b64url(crypto.getRandomValues(new Uint8Array(12)));
const SHORT_CODE = /^[A-Za-z0-9_-]{16}$/;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * The request a merchant's link points at. Accepts the short code and, for
 * links sent before short codes existed, "<request id>.<HMAC of the id>".
 */
async function requestFromToken(admin: Admin, token: unknown): Promise<RequestRow> {
  const invalid = new Fail(404, "This link is not valid.");
  if (typeof token !== "string") throw invalid;
  const t = token.trim();
  if (SHORT_CODE.test(t)) {
    const { data, error } = await admin.from("document_requests").select("*").eq("short_code", t).maybeSingle();
    if (error) throw new Error(`load request: ${error.message}`);
    if (!data) throw invalid;
    return data as RequestRow;
  }
  const [id, sig] = t.split(".");
  if (!LINK_SECRET || !id || !sig || !UUID.test(id) || !sameSecret(sig, await sign(id))) throw invalid;
  return loadRequest(admin, id);
}

const str = (v: unknown, max: number): string => (typeof v === "string" ? v.trim().slice(0, max) : "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function safeFileName(name: string): string {
  const cleaned = name.normalize("NFKD").replace(/[^\w.\- ]+/g, "").replace(/\s+/g, "-").replace(/^[.-]+/, "");
  return (cleaned || "file").slice(-120);
}

const isOpen = (r: RequestRow) => r.status === "open" && new Date(r.expires_at).getTime() > Date.now();

async function loadRequest(admin: Admin, id: string): Promise<RequestRow> {
  const { data, error } = await admin.from("document_requests").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`load request: ${error.message}`);
  if (!data) throw new Fail(404, "This link is not valid.");
  return data as RequestRow;
}

async function loadUploads(admin: Admin, id: string): Promise<UploadRow[]> {
  const { data, error } = await admin.from("document_uploads").select("*")
    .eq("request_id", id).eq("status", "uploaded").order("created_at");
  if (error) throw new Error(`load uploads: ${error.message}`);
  return (data ?? []) as UploadRow[];
}

const missingRequired = (r: RequestRow, uploads: UploadRow[]) =>
  r.items.filter((i) => i.required && !uploads.some((u) => u.item_key === i.key));

function merchantView(r: RequestRow, uploads: UploadRow[]) {
  return {
    merchantName: r.merchant_name,
    contactName: r.contact_name,
    note: r.note,
    status: isOpen(r) ? "open" : r.status === "open" ? "expired" : r.status,
    expiresAt: r.expires_at,
    maxFileBytes: MAX_FILE_BYTES,
    items: r.items.map((i) => ({
      ...i,
      files: uploads.filter((u) => u.item_key === i.key)
        .map((u) => ({ id: u.id, name: u.file_name, size: u.size_bytes })),
    })),
  };
}

async function resend(payload: Record<string, unknown>, idempotencyKey: string): Promise<string> {
  if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY is not set");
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

const bullet = (items: ChecklistItem[]) => items.map((i) => `- ${i.label}${i.required ? "" : " (if you have it)"}`).join("\n");
const firstName = (r: RequestRow) => (r.contact_name || "").split(/\s+/)[0] || "there";

async function emailLink(r: RequestRow) {
  const text = [
    `Hi ${firstName(r)},`,
    "",
    `To move ${r.merchant_name}'s application forward, please upload the documents below on this private page:`,
    linkFor(r),
    "",
    bullet(r.items),
    ...(r.note ? ["", r.note] : []),
    "",
    "Files go straight into secure storage rather than email, and the link is only for you. It works until " +
      new Date(r.expires_at).toLocaleDateString("en-GB", { day: "numeric", month: "long" }) + ".",
    "",
    "If anything on the list doesn't apply to you, just reply and tell me.",
    "",
    "Thanks,",
    "Aymen",
  ].join("\n");
  return resend(
    { from: FROM, to: [r.merchant_email], bcc: [OWNER], reply_to: OWNER, subject: `Documents for ${r.merchant_name}'s application`, text },
    `doc-link-${r.id}`,
  );
}

async function emailReminder(r: RequestRow, missing: ChecklistItem[], n: number) {
  const text = [
    `Hi ${firstName(r)},`,
    "",
    `A quick reminder: we still need these to submit ${r.merchant_name}'s application:`,
    bullet(missing),
    "",
    "You can upload them here:",
    linkFor(r),
    "",
    "If something is holding you up, reply and let me know.",
    "",
    "Thanks,",
    "Aymen",
  ].join("\n");
  return resend(
    { from: FROM, to: [r.merchant_email], bcc: [OWNER], reply_to: OWNER, subject: `Reminder: documents for ${r.merchant_name}`, text },
    `doc-reminder-${r.id}-${n}`,
  );
}

async function emailSubmitted(admin: Admin, r: RequestRow, uploads: UploadRow[]) {
  const lines: string[] = [
    `${r.merchant_name} has uploaded their documents${r.provider ? ` for ${r.provider}` : ""}.`,
    `Contact: ${r.contact_name ? `${r.contact_name} ` : ""}<${r.merchant_email}>`,
    "",
    "Download links work for 7 days.",
    "",
  ];
  // Sign every download link at once rather than one after another.
  const links = new Map(await Promise.all(uploads.map(async (f) => {
    const { data } = await admin.storage.from(BUCKET)
      .createSignedUrl(f.storage_path, DOWNLOAD_LINK_SECONDS, { download: f.file_name });
    return [f.id, data?.signedUrl] as const;
  })));
  for (const item of r.items) {
    const files = uploads.filter((u) => u.item_key === item.key);
    lines.push(`${item.label}${files.length ? "" : item.required ? "  MISSING" : "  (not provided)"}`);
    for (const f of files) {
      lines.push(`  ${f.file_name}: ${links.get(f.id) ?? "(link failed; the file is in storage)"}`);
    }
    lines.push("");
  }
  lines.push("Check the files before you send them on. Files are deleted " + RETENTION_DAYS + " days after the request closes.");
  return resend(
    {
      from: "ChosePayments documents <alerts@chosepayments.com>",
      to: [OWNER],
      reply_to: r.merchant_email,
      subject: `[Documents] ${r.merchant_name} is ready${r.provider ? ` for ${r.provider}` : ""}`,
      text: lines.join("\n"),
    },
    `doc-submitted-${r.id}`,
  );
}

// Supabase's edge runtime keeps the function alive for promises passed to
// EdgeRuntime.waitUntil after the response is sent. Elsewhere (tests), just run it.
declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void } | undefined;
function inBackground(p: Promise<unknown>) {
  if (typeof EdgeRuntime !== "undefined" && EdgeRuntime?.waitUntil) EdgeRuntime.waitUntil(p);
  else p.catch(() => {});
}

async function logError(admin: Admin, message: string) {
  try {
    await admin.from("error_events").insert({ kind: "document_request_error", message: message.slice(0, 1000), url: "document-requests" });
  } catch {
    /* never block on logging */
  }
}

// ---------------------------------------------------------------- merchant actions

async function merchantAction(admin: Admin, action: string, body: Record<string, unknown>) {
  const r = await requestFromToken(admin, body.token);
  const id = r.id;

  if (action === "view") return merchantView(r, await loadUploads(admin, id));
  if (!isOpen(r)) throw new Fail(409, "This request is closed. Reply to Aymen's email if you need to send more.");

  if (action === "upload") {
    const itemKey = str(body.itemKey, 60);
    const fileName = str(body.fileName, 200);
    const contentType = str(body.contentType, 120).toLowerCase();
    const size = Number(body.size);
    if (!r.items.some((i) => i.key === itemKey)) throw new Fail(400, "Unknown document.");
    if (!fileName) throw new Fail(400, "The file needs a name.");
    if (!ALLOWED_TYPES.has(contentType)) throw new Fail(400, "Please upload a PDF, an image, or a Word, Excel or CSV file.");
    if (!Number.isFinite(size) || size <= 0 || size > MAX_FILE_BYTES) throw new Fail(400, "Files must be under 15 MB.");

    const { count } = await admin.from("document_uploads").select("id", { count: "exact", head: true }).eq("request_id", id);
    if ((count ?? 0) >= MAX_FILES_PER_REQUEST) throw new Fail(400, "That's the most files this page takes. Reply to Aymen's email with the rest.");

    const uploadId = crypto.randomUUID();
    const path = `${id}/${uploadId}/${safeFileName(fileName)}`;
    const { error: insertError } = await admin.from("document_uploads").insert({
      id: uploadId, request_id: id, item_key: itemKey, file_name: fileName,
      content_type: contentType, size_bytes: size, storage_path: path, status: "pending",
    });
    if (insertError) throw new Error(`insert upload: ${insertError.message}`);
    const { data, error } = await admin.storage.from(BUCKET).createSignedUploadUrl(path);
    if (error || !data) throw new Error(`signed upload url: ${error?.message}`);
    return { uploadId, path: data.path, uploadToken: data.token };
  }

  if (action === "confirm" || action === "remove") {
    const uploadId = str(body.uploadId, 40);
    const { data: u } = await admin.from("document_uploads").select("*").eq("id", uploadId).eq("request_id", id).maybeSingle();
    if (!u) throw new Fail(404, "File not found.");
    const up = u as UploadRow;

    if (action === "remove") {
      await admin.storage.from(BUCKET).remove([up.storage_path]);
      await admin.from("document_uploads").delete().eq("id", up.id);
    } else {
      const { data: objects } = await admin.storage.from(BUCKET).list(`${id}/${up.id}`);
      const obj = objects?.find((o) => up.storage_path.endsWith(`/${o.name}`));
      if (!obj) throw new Fail(409, "The upload didn't finish. Please try that file again.");
      const size = Number((obj.metadata as Record<string, unknown> | null)?.size ?? up.size_bytes);
      await admin.from("document_uploads").update({ status: "uploaded", size_bytes: size }).eq("id", up.id);
    }
    return merchantView(r, await loadUploads(admin, id));
  }

  if (action === "submit") {
    const uploads = await loadUploads(admin, id);
    const missing = missingRequired(r, uploads);
    if (missing.length) throw new Fail(400, `Still needed: ${missing.map((m) => m.label).join("; ")}.`);
    const { data: claimed } = await admin.from("document_requests")
      .update({ status: "submitted", submitted_at: new Date().toISOString() })
      .eq("id", id).eq("status", "open").select("id");
    if (claimed?.length) {
      // Reply to the merchant straight away; the email to the owner goes out after.
      inBackground(
        emailSubmitted(admin, r, uploads)
          .catch((e) => logError(admin, `submitted email for ${id}: ${(e as Error).message}`)),
      );
    }
    return merchantView({ ...r, status: "submitted" }, uploads);
  }

  throw new Fail(400, "Unknown action.");
}

// ---------------------------------------------------------------- admin actions

async function adminAction(admin: Admin, action: string, body: Record<string, unknown>) {
  if (action === "templates") return { checklists: CHECKLISTS };

  if (action === "create") {
    const merchantName = str(body.merchantName, 120);
    const contactName = str(body.contactName, 120) || null;
    const merchantEmail = str(body.merchantEmail, 200).toLowerCase();
    const provider = str(body.provider, 120) || null;
    const note = str(body.note, 1000) || null;
    const checklist = checklistByKey(str(body.checklist, 40));
    if (!merchantName) throw new Fail(400, "Merchant name is required.");
    if (!EMAIL.test(merchantEmail)) throw new Fail(400, "A valid merchant email is required.");
    if (!checklist) throw new Fail(400, "Pick a checklist.");

    const drop = new Set(Array.isArray(body.dropItems) ? body.dropItems.map(String) : []);
    const extra = (Array.isArray(body.extraItems) ? body.extraItems : [])
      .map((label) => str(label, 200)).filter(Boolean).slice(0, 10)
      .map((label, n): ChecklistItem => ({ key: `extra_${n + 1}`, label, required: true }));
    const items = [...checklist.items.filter((i) => !drop.has(i.key)), ...extra];
    if (!items.length) throw new Fail(400, "The checklist is empty.");

    const days = Math.min(90, Math.max(3, Number(body.expiresDays) || 30));
    const { data, error } = await admin.from("document_requests").insert({
      short_code: newShortCode(),
      merchant_name: merchantName, contact_name: contactName, merchant_email: merchantEmail,
      provider, checklist: checklist.key, items, note,
      expires_at: new Date(Date.now() + days * 86400_000).toISOString(),
    }).select("*").single();
    if (error || !data) throw new Error(`create: ${error?.message}`);
    const r = data as RequestRow;

    let emailed = false;
    let emailError: string | undefined;
    if (body.sendEmail === true) {
      try {
        await emailLink(r);
        emailed = true;
      } catch (e) {
        emailError = (e as Error).message;
        await logError(admin, `link email for ${r.id}: ${emailError}`);
      }
    }
    return { id: r.id, link: linkFor(r), emailed, emailError };
  }

  if (action === "list") {
    const { data: reqs } = await admin.from("document_requests").select("*")
      .order("created_at", { ascending: false }).limit(50);
    const rows = (reqs ?? []) as RequestRow[];
    const { data: ups } = rows.length
      ? await admin.from("document_uploads").select("request_id,item_key")
        .in("request_id", rows.map((r) => r.id)).eq("status", "uploaded")
      : { data: [] };
    const uploads = (ups ?? []) as UploadRow[];
    return {
      requests: await Promise.all(rows.map(async (r) => {
        const mine = uploads.filter((u) => u.request_id === r.id);
        return {
          id: r.id,
          createdAt: r.created_at,
          merchantName: r.merchant_name,
          merchantEmail: r.merchant_email,
          provider: r.provider,
          status: isOpen(r) ? "open" : r.status === "open" ? "expired" : r.status,
          files: mine.length,
          missing: missingRequired(r, mine).map((i) => i.label),
          remindersSent: r.reminders_sent,
          link: isOpen(r) ? linkFor(r) : null,
        };
      })),
    };
  }

  if (action === "cancel") {
    const id = str(body.id, 40);
    if (!UUID.test(id)) throw new Fail(400, "Unknown request.");
    await admin.from("document_requests").update({ status: "cancelled" }).eq("id", id).eq("status", "open");
    return { ok: true };
  }

  throw new Fail(400, "Unknown action.");
}

// ---------------------------------------------------------------- daily run

async function daily(admin: Admin) {
  const report = { reminders: 0, remindersHeld: 0, expired: 0, purged: 0, strays: 0, errors: [] as string[] };
  const now = Date.now();

  // Expire open requests past their date.
  const { data: expired } = await admin.from("document_requests").update({ status: "expired" })
    .eq("status", "open").lt("expires_at", new Date(now).toISOString()).select("id");
  report.expired = expired?.length ?? 0;

  // Reminders on days 2, 5 and 9 while required items are missing.
  const { data: open } = await admin.from("document_requests").select("*").eq("status", "open");
  for (const r of (open ?? []) as RequestRow[]) {
    const due = REMINDER_DAYS[r.reminders_sent];
    if (due === undefined) continue;
    const ageDays = (now - new Date(r.created_at).getTime()) / 86400_000;
    if (ageDays < due) continue;
    if (r.last_reminder_at && now - new Date(r.last_reminder_at).getTime() < 20 * 3600_000) continue;
    const missing = missingRequired(r, await loadUploads(admin, r.id));
    if (!missing.length) continue;
    if (!REMINDERS_ON) {
      report.remindersHeld++;
      continue;
    }
    try {
      await emailReminder(r, missing, r.reminders_sent + 1);
      await admin.from("document_requests")
        .update({ reminders_sent: r.reminders_sent + 1, last_reminder_at: new Date().toISOString() }).eq("id", r.id);
      report.reminders++;
    } catch (e) {
      report.errors.push(`${r.id}: ${(e as Error).message}`);
    }
  }

  // Uploads that were started but never finished, older than a day.
  const { data: strays } = await admin.from("document_uploads").select("id,storage_path")
    .eq("status", "pending").lt("created_at", new Date(now - 86400_000).toISOString());
  for (const s of (strays ?? []) as UploadRow[]) {
    await admin.storage.from(BUCKET).remove([s.storage_path]);
    await admin.from("document_uploads").delete().eq("id", s.id);
    report.strays++;
  }

  // Retention: delete the files of closed requests after RETENTION_DAYS.
  const cutoff = new Date(now - RETENTION_DAYS * 86400_000).toISOString();
  const { data: closed } = await admin.from("document_requests").select("id,status,submitted_at,expires_at")
    .in("status", ["submitted", "expired", "cancelled"]).is("purged_at", null);
  for (const r of (closed ?? []) as RequestRow[]) {
    const closedAt = r.status === "submitted" && r.submitted_at ? r.submitted_at : r.expires_at;
    if (new Date(closedAt).getTime() > new Date(cutoff).getTime()) continue;
    const { data: files } = await admin.from("document_uploads").select("storage_path").eq("request_id", r.id);
    const paths = (files ?? []).map((f: { storage_path: string }) => f.storage_path);
    if (paths.length) {
      const { error } = await admin.storage.from(BUCKET).remove(paths);
      if (error) {
        report.errors.push(`purge ${r.id}: ${error.message}`);
        continue;
      }
    }
    await admin.from("document_uploads").delete().eq("request_id", r.id);
    await admin.from("document_requests").update({ purged_at: new Date().toISOString() }).eq("id", r.id);
    report.purged++;
  }

  if (report.errors.length) await logError(admin, `daily: ${report.errors.join(" | ")}`);
  return report;
}

// ---------------------------------------------------------------- entry

const MERCHANT_ACTIONS = new Set(["view", "upload", "confirm", "remove", "submit"]);
const ADMIN_ACTIONS = new Set(["templates", "create", "list", "cancel"]);

serve(async (req: Request): Promise<Response> => {
  const cors = corsHeaders(req);
  const reply = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", ...cors } });

  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return reply({ success: false, error: "Method not allowed" }, 405);

  const admin = adminClient();
  try {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const action = str(body.action, 20);

    if (action === "daily") {
      if (!sameSecret(req.headers.get("x-cron-secret") ?? "", CRON_SECRET)) return reply({ success: false, error: "Unauthorized" }, 401);
      return reply({ success: true, ...(await daily(admin)) });
    }

    if (!isAllowedOrigin(req.headers.get("origin"))) return reply({ success: false, error: "Forbidden" }, 403);
    const ip = getClientIp(req);

    if (ADMIN_ACTIONS.has(action)) {
      const limit = await checkRateLimit(admin, { fn: "document-requests-admin", perIp: 30, windowMinutes: 15 }, ip);
      if (!limit.allowed) return reply({ success: false, error: limit.message }, 429);
      if (!sameSecret(str(body.adminKey, 200), ADMIN_KEY)) return reply({ success: false, error: "Wrong key." }, 401);
      return reply({ success: true, ...(await adminAction(admin, action, body)) });
    }

    if (MERCHANT_ACTIONS.has(action)) {
      const limit = await checkRateLimit(admin, { fn: "document-requests", perIp: 120, global: 3000, windowMinutes: 10 }, ip);
      if (!limit.allowed) return reply({ success: false, error: limit.message }, 429);
      return reply({ success: true, ...(await merchantAction(admin, action, body)) });
    }

    return reply({ success: false, error: "Unknown action." }, 400);
  } catch (e) {
    if (e instanceof Fail) return reply({ success: false, error: e.message }, e.status);
    await logError(admin, (e as Error).message ?? String(e));
    return reply({ success: false, error: "Something went wrong. Please try again." }, 500);
  }
});
