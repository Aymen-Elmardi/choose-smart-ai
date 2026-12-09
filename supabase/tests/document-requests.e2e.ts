// End-to-end test for the document-requests edge function.
//
// Needs a local Supabase stack with the migrations applied and the function served:
//   supabase start && supabase db reset --local
//   supabase functions serve document-requests --env-file <file> --no-verify-jwt
// where <file> sets DOCUMENT_LINK_SECRET, DOCUMENT_ADMIN_KEY, DOCUMENT_CRON_SECRET,
// DOCUMENT_REMINDERS=off and LEAD_INBOX. Then:
//   FN_URL=http://127.0.0.1:54321/functions/v1/document-requests SUPABASE_URL=http://127.0.0.1:54321 \
//   SUPABASE_SERVICE_ROLE_KEY=... ANON_KEY=... DOCUMENT_ADMIN_KEY=... DOCUMENT_CRON_SECRET=... \
//   DOCUMENT_REMINDERS=off deno run -A supabase/tests/document-requests.e2e.ts
//
// Never point it at production: it creates, ages and purges requests.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const FN = Deno.env.get("FN_URL") ?? "http://localhost:8000";
const ORIGIN = "http://localhost:3000";
const url = Deno.env.get("SUPABASE_URL")!;
const anon = createClient(url, Deno.env.get("ANON_KEY")!);
const svc = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const ADMIN = Deno.env.get("DOCUMENT_ADMIN_KEY")!;

let pass = 0, fail = 0;
const check = (name: string, ok: boolean, extra: unknown = "") => {
  ok ? pass++ : fail++;
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`, ok ? "" : JSON.stringify(extra).slice(0, 400));
};

async function call(body: Record<string, unknown>, headers: Record<string, string> = { origin: ORIGIN }) {
  const res = await fetch(FN, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
  return { status: res.status, body: await res.json() };
}

// Admin
check("wrong admin key rejected", (await call({ action: "templates", adminKey: "nope" })).status === 401);
check("no origin rejected", (await call({ action: "templates", adminKey: ADMIN }, {})).status === 403);
const t = await call({ action: "templates", adminKey: ADMIN });
check("templates", t.body.checklists?.length === 3, t);

const c = await call({
  action: "create", adminKey: ADMIN, merchantName: "Test Merchant LLC", contactName: "Sam Test",
  merchantEmail: "sam@example.com", provider: "Payline", checklist: "us_standard",
  dropItems: ["voided_check"], extraItems: ["Website terms page screenshot"], sendEmail: false,
});
check("create gives a short /d/ link", c.status === 200 && /\/d\/[A-Za-z0-9_-]{16}$/.test(c.body.link ?? ""), c);
const token = c.body.link.split("/d/")[1];
check("link is short", c.body.link.length <= 60, c.body.link);

// Merchant
const tampered = token.slice(0, -2) + (token.endsWith("A") ? "BB" : "AA");
check("tampered code rejected", (await call({ action: "view", token: tampered })).status === 404);
check("random code rejected", (await call({ action: "view", token: "AAAAAAAAAAAAAAAA" })).status === 404);

// Links sent before short codes ("<id>.<HMAC>") still work.
const secret = Deno.env.get("DOCUMENT_LINK_SECRET");
if (secret) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`document-request:${c.body.id}`)));
  const sig = btoa(String.fromCharCode(...mac)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  check("old-style link still works", (await call({ action: "view", token: `${c.body.id}.${sig}` })).status === 200);
  check("old-style link with a bad signature rejected", (await call({ action: "view", token: `${c.body.id}.${sig.slice(0, -1)}x` })).status === 404);
}

let v = await call({ action: "view", token });
check("view hides provider", v.status === 200 && !JSON.stringify(v.body).includes("Payline"), v);
check("view has 6 items (dropped 1, added 1)", v.body.items?.length === 6, v.body.items?.map((i: { key: string }) => i.key));

check("bad type rejected", (await call({ action: "upload", token, itemKey: "formation", fileName: "x.exe", contentType: "application/x-msdownload", size: 10 })).status === 400);
check("too big rejected", (await call({ action: "upload", token, itemKey: "formation", fileName: "x.pdf", contentType: "application/pdf", size: 16 * 1024 * 1024 })).status === 400);
check("unknown item rejected", (await call({ action: "upload", token, itemKey: "nope", fileName: "x.pdf", contentType: "application/pdf", size: 10 })).status === 400);

async function upload(itemKey: string, name: string) {
  const bytes = new TextEncoder().encode(`%PDF-1.4 fake ${name}`);
  const u = await call({ action: "upload", token, itemKey, fileName: name, contentType: "application/pdf", size: bytes.length });
  if (u.status !== 200) return u;
  const { error } = await anon.storage.from("merchant-documents").uploadToSignedUrl(u.body.path, u.body.uploadToken, new Blob([bytes], { type: "application/pdf" }), { contentType: "application/pdf" });
  if (error) return { status: 0, body: { error: error.message } };
  return call({ action: "confirm", token, uploadId: u.body.uploadId });
}

// confirm without the upload must fail
const u0 = await call({ action: "upload", token, itemKey: "formation", fileName: "ghost.pdf", contentType: "application/pdf", size: 5 });
check("confirm without upload fails", (await call({ action: "confirm", token, uploadId: u0.body.uploadId })).status === 409);

v = await upload("formation", "Articles of Org.pdf");
check("upload + confirm", v.status === 200 && v.body.items.find((i: { key: string }) => i.key === "formation").files.length === 1, v);

// anon cannot read the bucket or tables directly
const { data: anonList } = await anon.storage.from("merchant-documents").list();
check("anon cannot list bucket", !anonList || anonList.length === 0, anonList);
const { data: anonRows } = await anon.from("document_requests").select("*");
check("anon cannot read requests", !anonRows || anonRows.length === 0, anonRows);

check("submit blocked while missing", (await call({ action: "submit", token })).status === 400);

const extra = await upload("bank_statements", "bank.pdf");
const toRemove = extra.body.items.find((i: { key: string }) => i.key === "bank_statements").files[0].id;
v = await call({ action: "remove", token, uploadId: toRemove });
check("remove", v.status === 200 && v.body.items.find((i: { key: string }) => i.key === "bank_statements").files.length === 0, v);

for (const k of ["ein_letter", "owner_id", "bank_statements", "extra_1"]) await upload(k, `${k}.pdf`);
const s = await call({ action: "submit", token });
check("submit", s.status === 200 && s.body.status === "submitted", s);
check("upload after submit refused", (await call({ action: "upload", token, itemKey: "formation", fileName: "late.pdf", contentType: "application/pdf", size: 5 })).status === 409);

const l = await call({ action: "list", adminKey: ADMIN });
check("list shows submitted", l.body.requests?.[0]?.status === "submitted" && l.body.requests[0].files === 5, l.body.requests?.[0]);

// Daily
check("daily needs cron secret", (await call({ action: "daily" }, {})).status === 401);
const reqId = c.body.id;
await svc.from("document_requests").update({ submitted_at: new Date(Date.now() - 200 * 86400_000).toISOString() }).eq("id", reqId);
const c2 = await call({ action: "create", adminKey: ADMIN, merchantName: "Slow Co", merchantEmail: "slow@example.com", checklist: "uk_eu", sendEmail: false });
const id2 = c2.body.id;
await svc.from("document_requests").update({ created_at: new Date(Date.now() - 3 * 86400_000).toISOString() }).eq("id", id2);
const c3 = await call({ action: "create", adminKey: ADMIN, merchantName: "Old Co", merchantEmail: "old@example.com", checklist: "uk_eu", sendEmail: false });
await svc.from("document_requests").update({ expires_at: new Date(Date.now() - 86400_000).toISOString() }).eq("id", c3.body.id);

const d = await call({ action: "daily" }, { "x-cron-secret": Deno.env.get("DOCUMENT_CRON_SECRET")! });
console.log("daily report:", JSON.stringify(d.body));
check("daily expired 1", d.body.expired === 1, d.body);
check("daily purged the old submitted request", d.body.purged === 1, d.body);
check("daily removed the ghost pending upload? (only after 1 day, so 0)", d.body.strays === 0, d.body);
const reminderOk = Deno.env.get("DOCUMENT_REMINDERS") === "on" ? d.body.errors.length === 1 : d.body.remindersHeld === 1;
check("reminder due on day 2 (held when off / tried when on)", reminderOk, d.body);
const { data: left } = await svc.storage.from("merchant-documents").list(reqId);
check("purged files are gone", (left ?? []).length === 0, left);
const { data: rowAfter } = await svc.from("document_requests").select("purged_at,status").eq("id", reqId).single();
check("purged_at set", !!rowAfter?.purged_at, rowAfter);

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) Deno.exit(1);
