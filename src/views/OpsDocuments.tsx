'use client'

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Check, Copy, Loader2 } from "lucide-react";
import { callDocuments } from "@/lib/documentRequests";

const KEY_STORAGE = "cp_document_admin_key";

interface Item { key: string; label: string; required: boolean }
interface Checklist { key: string; name: string; items: Item[] }
interface RequestSummary {
  id: string;
  createdAt: string;
  merchantName: string;
  merchantEmail: string;
  provider: string | null;
  status: string;
  files: number;
  missing: string[];
  remindersSent: number;
  link: string | null;
}

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
      onClick={() => {
        navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
    >
      {done ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
      {done ? "Copied" : "Copy link"}
    </button>
  );
}

/** Aymen's page for creating document requests: /ops/documents. Not linked anywhere, not indexed. */
export default function OpsDocuments() {
  const [adminKey, setAdminKey] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [requests, setRequests] = useState<RequestSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [merchantName, setMerchantName] = useState("");
  const [contactName, setContactName] = useState("");
  const [merchantEmail, setMerchantEmail] = useState("");
  const [provider, setProvider] = useState("");
  const [checklistKey, setChecklistKey] = useState("");
  const [dropped, setDropped] = useState<Set<string>>(new Set());
  const [extra, setExtra] = useState("");
  const [note, setNote] = useState("");
  const [expiresDays, setExpiresDays] = useState(30);
  const [sendEmail, setSendEmail] = useState(true);
  const [created, setCreated] = useState<{ link: string; emailed: boolean; emailError?: string } | null>(null);

  const refresh = useCallback(async (key: string) => {
    const [t, l] = await Promise.all([
      callDocuments<{ checklists: Checklist[] }>({ action: "templates", adminKey: key }),
      callDocuments<{ requests: RequestSummary[] }>({ action: "list", adminKey: key }),
    ]);
    setChecklists(t.checklists);
    setChecklistKey((k) => k || t.checklists[0]?.key || "");
    setRequests(l.requests);
  }, []);

  const unlock = useCallback(async (key: string) => {
    setBusy(true);
    setError(null);
    try {
      await refresh(key);
      localStorage.setItem(KEY_STORAGE, key);
      setUnlocked(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't unlock.");
    } finally {
      setBusy(false);
    }
  }, [refresh]);

  useEffect(() => {
    const saved = localStorage.getItem(KEY_STORAGE);
    if (saved) {
      setAdminKey(saved);
      unlock(saved);
    }
  }, [unlock]);

  const checklist = checklists.find((c) => c.key === checklistKey);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setCreated(null);
    try {
      const res = await callDocuments<{ link: string; emailed: boolean; emailError?: string }>({
        action: "create",
        adminKey,
        merchantName,
        contactName,
        merchantEmail,
        provider,
        checklist: checklistKey,
        dropItems: [...dropped],
        extraItems: extra.split("\n").map((s) => s.trim()).filter(Boolean),
        note,
        expiresDays,
        sendEmail,
      });
      setCreated(res);
      setMerchantName("");
      setContactName("");
      setMerchantEmail("");
      setProvider("");
      setDropped(new Set());
      setExtra("");
      setNote("");
      await refresh(adminKey);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't create it.");
    } finally {
      setBusy(false);
    }
  };

  const cancel = async (id: string) => {
    if (!window.confirm("Close this request? The merchant's link will stop working.")) return;
    try {
      await callDocuments({ action: "cancel", adminKey, id });
      await refresh(adminKey);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't close it.");
    }
  };

  if (!unlocked) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center p-6">
        <form
          className="w-full max-w-sm space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            unlock(adminKey);
          }}
        >
          <h1 className="text-xl font-bold text-foreground">Document requests</h1>
          <Input type="password" placeholder="Admin key" value={adminKey} onChange={(e) => setAdminKey(e.target.value)} />
          <Button type="submit" disabled={busy || !adminKey}>
            {busy && <Loader2 className="w-4 h-4 animate-spin mr-2" />}Open
          </Button>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-10">
        <h1 className="text-2xl font-bold text-foreground">Document requests</h1>

        <form onSubmit={create} className="bg-card border border-border rounded-2xl p-6 space-y-4 max-w-2xl">
          <h2 className="font-semibold text-foreground">New request</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <Input placeholder="Merchant (company) name" value={merchantName} onChange={(e) => setMerchantName(e.target.value)} required />
            <Input placeholder="Contact name" value={contactName} onChange={(e) => setContactName(e.target.value)} />
            <Input type="email" placeholder="Contact email" value={merchantEmail} onChange={(e) => setMerchantEmail(e.target.value)} required />
            <Input placeholder="Provider (only you see this)" value={provider} onChange={(e) => setProvider(e.target.value)} />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Checklist</label>
            <select
              className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              value={checklistKey}
              onChange={(e) => {
                setChecklistKey(e.target.value);
                setDropped(new Set());
              }}
            >
              {checklists.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}
            </select>
            <ul className="mt-3 space-y-1">
              {checklist?.items.map((i) => (
                <li key={i.key}>
                  <label className="flex items-center gap-2 text-sm text-foreground">
                    <input
                      type="checkbox"
                      checked={!dropped.has(i.key)}
                      onChange={(e) => {
                        const next = new Set(dropped);
                        if (e.target.checked) next.delete(i.key);
                        else next.add(i.key);
                        setDropped(next);
                      }}
                    />
                    {i.label}
                    {!i.required && <span className="text-muted-foreground">(optional)</span>}
                  </label>
                </li>
              ))}
            </ul>
          </div>

          <Textarea placeholder="Extra documents, one per line (required)" value={extra} onChange={(e) => setExtra(e.target.value)} rows={2} />
          <Textarea placeholder="Note shown to the merchant (optional)" value={note} onChange={(e) => setNote(e.target.value)} rows={2} />

          <div className="flex flex-wrap items-center gap-6 text-sm text-foreground">
            <label className="flex items-center gap-2">
              Link works for
              <Input type="number" min={3} max={90} value={expiresDays} onChange={(e) => setExpiresDays(Number(e.target.value))} className="w-20" />
              days
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} />
              Email the link to the merchant now (you get a copy)
            </label>
          </div>

          <Button type="submit" disabled={busy}>
            {busy && <Loader2 className="w-4 h-4 animate-spin mr-2" />}Create request
          </Button>
          {error && <p className="text-sm text-destructive">{error}</p>}
          {created && (
            <div className="rounded-lg bg-primary/5 border border-primary/30 p-4 text-sm space-y-2">
              <p className="text-foreground">
                {created.emailed ? "Created and emailed to the merchant." : created.emailError ? `Created, but the email failed: ${created.emailError}` : "Created. Send the link yourself:"}
              </p>
              <p className="break-all text-muted-foreground">{created.link}</p>
              <CopyButton text={created.link} />
            </div>
          )}
        </form>

        <section>
          <h2 className="font-semibold text-foreground mb-3">Recent requests</h2>
          {requests.length === 0 ? (
            <p className="text-sm text-muted-foreground">None yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-4">Created</th>
                    <th className="py-2 pr-4">Merchant</th>
                    <th className="py-2 pr-4">Provider</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 pr-4">Still missing</th>
                    <th className="py-2 pr-4">Reminders</th>
                    <th className="py-2" />
                  </tr>
                </thead>
                <tbody>
                  {requests.map((r) => (
                    <tr key={r.id} className="border-t border-border align-top">
                      <td className="py-2 pr-4 whitespace-nowrap">{new Date(r.createdAt).toLocaleDateString("en-GB")}</td>
                      <td className="py-2 pr-4">{r.merchantName}<div className="text-muted-foreground">{r.merchantEmail}</div></td>
                      <td className="py-2 pr-4">{r.provider ?? ""}</td>
                      <td className="py-2 pr-4">{r.status} · {r.files} files</td>
                      <td className="py-2 pr-4">{r.status === "open" ? (r.missing.join("; ") || "nothing") : ""}</td>
                      <td className="py-2 pr-4">{r.remindersSent}</td>
                      <td className="py-2 whitespace-nowrap space-x-3">
                        {r.link && <CopyButton text={r.link} />}
                        {r.status === "open" && (
                          <button type="button" className="text-sm text-destructive hover:underline" onClick={() => cancel(r.id)}>
                            Close
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
