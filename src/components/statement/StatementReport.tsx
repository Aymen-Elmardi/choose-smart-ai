'use client'

import { useState } from "react";
import { ArrowRight, CheckCircle2, Info, Loader2, RotateCcw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent, trackFormError } from "@/lib/analytics";
import { getLeadAttribution } from "@/lib/leadAttribution";
import { BOOKING_URL } from "@/lib/booking";
import type { StatementAnalysis, StatementMarket } from "@/lib/statement/analyzeStatement";

interface StatementReportProps {
  analysis: StatementAnalysis;
  email: string;
  market: StatementMarket;
  onReset: () => void;
}

const VERDICT = {
  "well-priced": { label: "Your rate looks competitive", pill: "bg-primary/10 text-primary" },
  "mid-market": { label: "There's room to save", pill: "bg-amber-100 text-amber-800" },
  "likely-overpaying": { label: "You're likely overpaying", pill: "bg-amber-100 text-amber-800" },
} as const;

const PRICING_LABEL: Record<string, string> = {
  "interchange++": "Interchange-plus",
  blended: "Flat or blended rate",
  unknown: "Not clear from the statement",
};

/** The most likely reason the rate is where it is, from the pricing model. */
const costDriver = (analysis: StatementAnalysis): string | null => {
  const c = analysis.comparison;
  if (!c) return null;
  if (analysis.pricingModel === "blended") {
    return c.verdict === "well-priced"
      ? "You're on one flat rate for every card, and it's a good one. Check that it isn't due to rise after an introductory period."
      : "You pay one flat rate on every card, including debit cards that cost the processor far less. Interchange-plus pricing passes those lower costs on to you.";
  }
  if (analysis.pricingModel === "interchange++") {
    return c.verdict === "well-priced"
      ? "You're on interchange-plus and the markup looks fair. Monthly and per-transaction fees are the next thing to check."
      : "You're already on interchange-plus, but the markup on top looks high for your volume. That markup is the part processors negotiate on.";
  }
  return "We couldn't tell your pricing model from this statement. We'll check it by hand when we look at your options.";
};

// Scale for the rate bar, in percent.
const SCALE_MIN = 1.5;
const SCALE_MAX = 4.0;
const pos = (rate: number) =>
  `${Math.min(100, Math.max(0, ((rate - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100))}%`;

const StatementReport = ({ analysis, email, market, onReset }: StatementReportProps) => {
  const cur = market === "us" ? "$" : "£";
  const money = (n: number | null) => (n == null ? null : `${cur}${Math.round(n).toLocaleString("en-US")}`);
  const c = analysis.comparison;
  const verdict = c ? VERDICT[c.verdict] : null;
  const annual = c?.annualOverpayGBP ?? null;
  const showSaving = c != null && c.verdict !== "well-priced" && annual != null && annual > 0;
  const rate = analysis.effectiveRatePct;
  const driver = costDriver(analysis);

  const metaParts = [analysis.provider, analysis.period, PRICING_LABEL[analysis.pricingModel] ?? null].filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-6 md:p-8">
        <p className="text-sm text-muted-foreground">
          Your statement, reviewed{metaParts.length ? ` · ${metaParts.join(" · ")}` : ""}
        </p>

        {verdict && (
          <span className={`inline-block mt-4 text-xs font-semibold rounded-md px-2.5 py-1 ${verdict.pill}`}>
            {verdict.label}
          </span>
        )}

        {showSaving ? (
          <>
            <h1 className="mt-2 [font-family:var(--cp-font-display)] text-4xl md:text-5xl font-bold text-foreground">
              {money(annual)} <span className="text-xl md:text-2xl font-semibold text-muted-foreground">a year</span>
            </h1>
            <p className="text-muted-foreground mt-2">
              About {money(c!.monthlyOverpayGBP)} a month more than the ~{c!.goodRate}% all-in rate we can typically
              get businesses like yours.
            </p>
          </>
        ) : c?.verdict === "well-priced" ? (
          <>
            <h1 className="mt-2 [font-family:var(--cp-font-display)] text-3xl md:text-4xl font-bold text-foreground">You're paying a fair rate</h1>
            <p className="text-muted-foreground mt-2">
              Your all-in rate of {rate}% is at or below the ~{c.goodRate}% we can typically get businesses like yours.
            </p>
          </>
        ) : c ? (
          <>
            <h1 className="mt-2 [font-family:var(--cp-font-display)] text-3xl md:text-4xl font-bold text-foreground">You pay {rate}% all-in</h1>
            <p className="text-muted-foreground mt-2">
              That's above the ~{c.goodRate}% we can typically get businesses like yours. We couldn't read your card
              sales clearly enough to put a yearly figure on it.
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-2 [font-family:var(--cp-font-display)] text-3xl font-bold text-foreground">We need to look at this one by hand</h1>
            <p className="text-muted-foreground mt-2">
              We couldn't read the fee figures from this statement with confidence. Ask for quotes below and we'll go
              through it ourselves.
            </p>
          </>
        )}

        <div className="grid grid-cols-3 gap-3 mt-6">
          <Stat label="Card sales" value={money(analysis.totalCardVolumeGBP)} />
          <Stat label="Fees" value={money(analysis.totalFeesGBP)} />
          <Stat label="All-in rate" value={rate != null ? `${rate}%` : null} />
        </div>

        {c && rate != null && (
          <div className="mt-7" aria-label={`Your all-in rate of ${rate}% compared with ${c.goodRate}% and ${c.typicalRate}%`}>
            <p className="text-sm text-muted-foreground mb-3">Your all-in rate compared</p>
            <div className="relative h-3 rounded-full bg-muted">
              <div
                className="absolute inset-y-0 left-0 rounded-l-full bg-primary/25"
                style={{ width: pos(c.goodRate) }}
              />
              <Marker at={pos(c.goodRate)} className="bg-primary" />
              <Marker at={pos(c.typicalRate)} className="bg-muted-foreground/60" />
              <Marker at={pos(rate)} className="bg-amber-600" big />
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-3 text-xs">
              <Key className="bg-amber-600" text={`You: ${rate}%`} strong />
              <Key className="bg-primary" text={`~${c.goodRate}% we can typically get`} />
              <Key className="bg-muted-foreground/60" text={`~${c.typicalRate}% flat-rate providers`} />
            </div>
          </div>
        )}

        {driver && (
          <div className="mt-6 border-l-4 border-primary pl-4">
            <p className="text-sm font-semibold text-foreground">What's driving your cost</p>
            <p className="text-sm text-muted-foreground mt-1">{driver}</p>
          </div>
        )}

        {analysis.confidence === "low" && c && (
          <p className="flex items-start gap-2 text-xs text-muted-foreground mt-5">
            <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            Some figures were hard to read, so treat this as a rough guide. We check every statement by hand before
            asking for quotes.
          </p>
        )}
      </div>

      <QuoteRequest analysis={analysis} email={email} cur={cur} annual={showSaving ? annual : null} />

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>Read automatically from your statement. Indicative, not a formal quote.</span>
        <button type="button" onClick={onReset} className="inline-flex items-center gap-1.5 text-primary font-medium hover:underline">
          <RotateCcw className="w-3.5 h-3.5" /> Check another statement
        </button>
      </div>
    </div>
  );
};

const QuoteRequest = ({
  analysis,
  email,
  cur,
  annual,
}: {
  analysis: StatementAnalysis;
  email: string;
  cur: string;
  annual: number | null;
}) => {
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Enter your name.");
    if (!business.trim()) return setError("Enter your business name.");
    setError(null);
    setState("sending");

    const fmt = (n: number | null) => (n == null ? "not read" : `${cur}${Math.round(n).toLocaleString("en-US")}`);
    const message = [
      "Quote request from the statement check.",
      `Provider: ${analysis.provider ?? "not read"}`,
      `Period: ${analysis.period ?? "not read"}`,
      `Card sales: ${fmt(analysis.totalCardVolumeGBP)}`,
      `Fees: ${fmt(analysis.totalFeesGBP)}`,
      `All-in rate: ${analysis.effectiveRatePct != null ? `${analysis.effectiveRatePct}%` : "not read"}`,
      `Pricing model: ${analysis.pricingModel}`,
      `Estimated yearly saving shown: ${fmt(annual)}`,
      `Read confidence: ${analysis.confidence}`,
      note.trim() ? `Their note: ${note.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const { landingPage, previousPage } = getLeadAttribution();
      const { error: fnError } = await supabase.functions.invoke("send-contact-email", {
        body: { name: name.trim(), email, businessName: business.trim(), message, landingPage, previousPage },
      });
      if (fnError) throw fnError;
      trackEvent("quote_request_submit", {
        form_id: "statement_quote",
        verdict: analysis.comparison?.verdict ?? "none",
      });
      setState("sent");
    } catch (err) {
      trackFormError("statement_review", err);
      setError("That didn't send. Try again, or email us at hello@chosepayments.com.");
      setState("idle");
    }
  };

  if (state === "sent") {
    return (
      <div className="rounded-2xl bg-primary/5 border border-primary/20 p-6 flex items-start gap-3" aria-live="polite">
        <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-foreground">Request sent</p>
          <p className="text-sm text-muted-foreground mt-1">
            We'll check your statement by hand and email offers to <span className="text-foreground">{email}</span>{" "}
            within 48 hours.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="bg-card border-2 border-primary/30 rounded-2xl p-6 md:p-8">
      <div className="grid md:grid-cols-[1.1fr_1fr] gap-6 items-start">
        <div>
          <h2 className="[font-family:var(--cp-font-display)] text-2xl font-bold text-foreground">Get offers that beat this</h2>
          <p className="text-muted-foreground mt-2">
            We'll ask two or three providers that suit your business to quote against your statement, and email you
            their offers within 48 hours. No call unless you want one.
          </p>
          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-cta="call"
            data-placement="statement_report"
            className="inline-flex items-center gap-1.5 text-sm text-primary font-medium mt-4 hover:underline"
          >
            Prefer to talk? Book a 30-minute call <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
        <div className="space-y-3">
          <Field id="quote-name" label="Your name" value={name} onChange={setName} autoComplete="name" />
          <Field id="quote-business" label="Business name" value={business} onChange={setBusiness} autoComplete="organization" />
          <Field id="quote-note" label="Anything we should know? (optional)" value={note} onChange={setNote} />
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={state === "sending"}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-primary-foreground font-semibold h-12 px-5 transition-colors [@media(hover:hover)]:hover:bg-primary/90"
          >
            {state === "sending" ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Get my quotes
          </button>
          <p className="text-xs text-muted-foreground text-center">Offers go to {email}.</p>
        </div>
      </div>
    </form>
  );
};

const Field = ({
  id,
  label,
  value,
  onChange,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
}) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-foreground mb-1.5">
      {label}
    </label>
    <input
      id={id}
      value={value}
      autoComplete={autoComplete}
      onChange={(e) => onChange(e.target.value)}
      className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-base md:text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    />
  </div>
);

const Stat = ({ label, value }: { label: string; value: string | null }) => (
  <div className="rounded-lg bg-muted/60 p-3">
    <div className="text-xs text-muted-foreground">{label}</div>
    <div className="[font-family:var(--cp-font-display)] text-lg md:text-xl font-bold text-foreground">{value ?? "n/a"}</div>
  </div>
);

const Marker = ({ at, className, big }: { at: string; className: string; big?: boolean }) => (
  <span
    aria-hidden="true"
    className={`absolute rounded-full -translate-x-1/2 ${big ? "-top-1.5 h-6 w-1.5" : "-top-1 h-5 w-1"} ${className}`}
    style={{ left: at }}
  />
);

const Key = ({ className, text, strong }: { className: string; text: string; strong?: boolean }) => (
  <span className={`inline-flex items-center gap-1.5 ${strong ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
    <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${className}`} />
    {text}
  </span>
);

export default StatementReport;
