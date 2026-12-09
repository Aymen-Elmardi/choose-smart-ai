'use client'

import { useEffect, useRef, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, FileText, Loader2, Lock, Trash2, Upload } from "lucide-react";
import {
  ACCEPT,
  callDocuments,
  formatSize,
  uploadDocument,
  type DocView,
} from "@/lib/documentRequests";

const TOKEN_KEY = "cp_document_token";

/** How many files upload at the same time. */
const PARALLEL_UPLOADS = 3;

/** A file the merchant picked that is still uploading. It is shown as done straight away. */
interface PendingFile {
  tempId: string;
  itemKey: string;
  name: string;
  size: number;
}

/**
 * The merchant's private upload page: chosepayments.com/documents#<token>.
 *
 * The token travels in the URL fragment, which browsers never send to a server,
 * so it stays out of request logs. It is moved into sessionStorage and the
 * fragment is cleared on load, so it is not in the address bar either.
 *
 * Everything is optimistic. A picked file is listed as done at once and uploads
 * in the background, three at a time; if one fails it is taken off the list
 * with a message. "Send my documents" shows the thank-you screen at once, then
 * finishes any uploads and submits behind it. If that fails, the page comes
 * back with the reason.
 */
export default function DocumentUpload() {
  const [token, setToken] = useState<string | null>(null);
  const [view, setView] = useState<DocView | null>(null);
  const [loading, setLoading] = useState(true);
  const [fatal, setFatal] = useState<string | null>(null);
  const [busyItem, setBusyItem] = useState<string | null>(null);
  const [itemError, setItemError] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingFile[]>([]);
  const [finishing, setFinishing] = useState(false); // thank-you shown, work still running
  const inflight = useRef(new Set<Promise<void>>());
  const waiting = useRef<Array<() => void>>([]);
  const active = useRef(0);
  const viewRef = useRef<DocView | null>(null);
  viewRef.current = view;

  /** Runs uploads at most PARALLEL_UPLOADS at a time. */
  const slot = async <T,>(job: () => Promise<T>): Promise<T> => {
    if (active.current >= PARALLEL_UPLOADS) await new Promise<void>((go) => waiting.current.push(go));
    active.current++;
    try {
      return await job();
    } finally {
      active.current--;
      waiting.current.shift()?.();
    }
  };

  // Warn before leaving while files are still uploading.
  useEffect(() => {
    if (!pending.length && !finishing) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [pending.length, finishing]);

  useEffect(() => {
    const fromHash = window.location.hash.replace(/^#/, "").trim();
    if (fromHash) {
      sessionStorage.setItem(TOKEN_KEY, fromHash);
      window.history.replaceState(null, "", window.location.pathname);
    }
    const t = fromHash || sessionStorage.getItem(TOKEN_KEY);
    if (!t) {
      setFatal("This page needs the private link from your email. Open the link in the email again.");
      setLoading(false);
      return;
    }
    setToken(t);
    callDocuments<DocView>({ action: "view", token: t })
      .then(setView)
      .catch((e) => setFatal(e.message))
      .finally(() => setLoading(false));
  }, []);

  const onFiles = (itemKey: string, files: FileList | null) => {
    if (!token || !files?.length || !view) return;
    setItemError((s) => ({ ...s, [itemKey]: "" }));
    const tooBig = Array.from(files).filter((f) => f.size > view.maxFileBytes);
    if (tooBig.length) {
      setItemError((s) => ({
        ...s,
        [itemKey]: `${tooBig.map((f) => f.name).join(", ")} ${tooBig.length === 1 ? "is" : "are"} over 15 MB. Please send a smaller copy.`,
      }));
    }
    for (const file of Array.from(files).filter((f) => f.size <= view.maxFileBytes)) {
      const tempId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      setPending((p) => [...p, { tempId, itemKey, name: file.name, size: file.size }]);
      const run = slot(async () => {
        try {
          // Uploads finish in any order, so add just this file rather than
          // replacing the page with a reply that may miss the others.
          const { uploadId, view: after } = await uploadDocument(token, itemKey, file);
          const saved = after.items.find((i) => i.key === itemKey)?.files.find((f) => f.id === uploadId);
          if (saved) {
            setView((v) => v && {
              ...v,
              items: v.items.map((i) =>
                i.key === itemKey && !i.files.some((f) => f.id === uploadId) ? { ...i, files: [...i.files, saved] } : i,
              ),
            });
          }
        } catch (e) {
          const why = e instanceof Error ? e.message : "";
          setItemError((s) => ({
            ...s,
            [itemKey]: `${file.name} didn't upload${why && !why.includes(file.name) ? ` (${why})` : ""}. Please add it again.`,
          }));
        } finally {
          setPending((p) => p.filter((x) => x.tempId !== tempId));
        }
      });
      inflight.current.add(run);
      run.finally(() => inflight.current.delete(run));
    }
  };

  const onRemove = async (itemKey: string, uploadId: string) => {
    if (!token) return;
    setBusyItem(itemKey);
    try {
      setView(await callDocuments<DocView>({ action: "remove", token, uploadId }));
    } catch (e) {
      setItemError((s) => ({ ...s, [itemKey]: e instanceof Error ? e.message : "Couldn't remove that file." }));
    } finally {
      setBusyItem(null);
    }
  };

  const onSubmit = async () => {
    if (!token) return;
    setSubmitting(true);
    setSubmitError(null);
    setFinishing(true); // show the thank-you screen now
    try {
      while (inflight.current.size) await Promise.allSettled([...inflight.current]);
      const stillMissing = viewRef.current?.items.filter((i) => i.required && i.files.length === 0) ?? [];
      if (stillMissing.length) {
        throw new Error(`Some files didn't upload: please add ${stillMissing.map((i) => i.label).join("; ")} again.`);
      }
      setView(await callDocuments<DocView>({ action: "submit", token }));
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setFinishing(false);
      setSubmitting(false);
    }
  };

  const pendingFor = (itemKey: string) => pending.filter((p) => p.itemKey === itemKey);
  const missing = view?.items.filter((i) => i.required && i.files.length === 0 && pendingFor(i.key).length === 0) ?? [];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-32 pb-24">
        <div className="section-container max-w-2xl mx-auto">
          {loading ? (
            <div className="text-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
            </div>
          ) : fatal || !view ? (
            <div className="text-center py-16">
              <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-4">We couldn't open this page</h1>
              <p className="text-muted-foreground">{fatal}</p>
            </div>
          ) : view.status === "submitted" || finishing ? (
            <div className="text-center py-16">
              <CheckCircle2 className="w-12 h-12 text-primary mx-auto mb-6" />
              <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-4">Thank you, everything is in</h1>
              <p className="text-muted-foreground">
                Aymen has your documents for {view.merchantName} and will be in touch about the next step.
              </p>
              {finishing && pending.length > 0 && (
                <p className="mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Finishing the last {pending.length === 1 ? "file" : `${pending.length} files`}. Please keep this page open
                  for a moment.
                </p>
              )}
            </div>
          ) : view.status !== "open" ? (
            <div className="text-center py-16">
              <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-4">This page has closed</h1>
              <p className="text-muted-foreground">
                Reply to Aymen's email if you still need to send documents for {view.merchantName}.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
                  Documents for {view.merchantName}
                </h1>
                <p className="text-muted-foreground">
                  Upload each document below. You can add more than one file to an item, and come back to
                  this page from the email link until{" "}
                  {new Date(view.expiresAt).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}.
                </p>
                {view.note && <p className="mt-4 text-foreground whitespace-pre-line">{view.note}</p>}
                <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                  <Lock className="w-4 h-4 shrink-0" />
                  Files go to private storage that only ChosePayments can open. They are deleted after your
                  application is done.
                </p>
              </div>

              <ul className="space-y-4">
                {view.items.map((item) => {
                  const queued = pendingFor(item.key);
                  const done = item.files.length > 0 || queued.length > 0;
                  const busy = busyItem === item.key;
                  return (
                    <li key={item.key} className="bg-card border border-border rounded-2xl p-5">
                      <div className="flex items-start gap-3">
                        {done ? (
                          <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-foreground">
                            {item.label}
                            {!item.required && <span className="ml-2 text-sm font-normal text-muted-foreground">if you have it</span>}
                          </p>
                          {item.help && <p className="text-sm text-muted-foreground mt-1">{item.help}</p>}

                          {done && (
                            <ul className="mt-3 space-y-2">
                              {item.files.map((f) => (
                                <li key={f.id} className="flex items-center gap-2 text-sm">
                                  <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
                                  <span className="truncate text-foreground">{f.name}</span>
                                  <span className="text-muted-foreground shrink-0">{formatSize(f.size)}</span>
                                  <button
                                    type="button"
                                    onClick={() => onRemove(item.key, f.id)}
                                    disabled={busy}
                                    className="ml-auto p-1 text-muted-foreground hover:text-destructive disabled:opacity-50"
                                    aria-label={`Remove ${f.name}`}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </li>
                              ))}
                              {queued.map((f) => (
                                <li key={f.tempId} className="flex items-center gap-2 text-sm">
                                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                                  <span className="truncate text-foreground">{f.name}</span>
                                  <span className="text-muted-foreground shrink-0">{formatSize(f.size)}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          <label
                            className={`mt-3 inline-flex items-center gap-2 text-sm font-medium rounded-lg border px-3 py-2 cursor-pointer transition-colors ${
                              busy ? "opacity-60 pointer-events-none" : "hover:border-primary/50"
                            }`}
                          >
                            <Upload className="w-4 h-4" />
                            {done ? "Add another file" : "Upload"}
                            <input
                              type="file"
                              multiple
                              accept={ACCEPT}
                              className="hidden"
                              onChange={(e) => {
                                onFiles(item.key, e.target.files);
                                e.target.value = "";
                              }}
                            />
                          </label>
                          {itemError[item.key] && <p className="mt-2 text-sm text-destructive">{itemError[item.key]}</p>}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-8 bg-card border border-border rounded-2xl p-6 text-center">
                {missing.length > 0 ? (
                  <p className="text-sm text-muted-foreground mb-4">
                    {missing.length === 1 ? "1 item still needed" : `${missing.length} items still needed`} before you
                    can send everything.
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground mb-4">
                    Everything required is uploaded. Send it when you're ready; you won't be able to add files after.
                  </p>
                )}
                <Button size="lg" onClick={onSubmit} disabled={missing.length > 0 || submitting || busyItem !== null}>
                  {submitting && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                  {submitting ? "Sending…" : "Send my documents"}
                </Button>
                {submitError && <p className="mt-3 text-sm text-destructive">{submitError}</p>}
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
