'use client'
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { LOGO, IS_SEASONAL_LOGO } from "@/lib/brand";
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Check, ArrowRight, ArrowUpRight, Loader2 } from "lucide-react";
import Footer from "@/components/Footer";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import type { QuizAnswers, QuizSegment } from "@/types/quiz";
import { SEGMENT_LABELS } from "@/lib/quiz/quizSegment";
import { initializeSessionTracking } from "@/lib/sessionTracking";
import { trackEvent, trackFormError } from "@/lib/analytics";
import { BOOKING_URL } from "@/lib/booking";

// The page shows the name of the top match (from quiz-recommendation's preview
// mode) and nothing else about the result. The full
// recommendation is calculated by the submit-assessment edge function once the
// visitor gives an email, and is only ever sent by email.

const readStoredAnswers = (): QuizAnswers | null => {
  try {
    const raw = sessionStorage.getItem("quizAnswers");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<QuizAnswers>;
    return {
      salesChannel: typeof parsed.salesChannel === "string" ? parsed.salesChannel : "",
      businessType: typeof parsed.businessType === "string" ? parsed.businessType : "",
      priorities: Array.isArray(parsed.priorities)
        ? parsed.priorities.filter((p): p is string => typeof p === "string")
        : [],
      location: typeof parsed.location === "string" ? parsed.location : "",
      monthlyVolume: typeof parsed.monthlyVolume === "string" ? parsed.monthlyVolume : "",
      avgTransaction: typeof parsed.avgTransaction === "string" ? parsed.avgTransaction : "",
      features: Array.isArray(parsed.features)
        ? parsed.features.filter((f): f is string => typeof f === "string")
        : [],
      // Industry + segmentation are needed by the engine and results templates
      industry: typeof parsed.industry === "string" ? parsed.industry : undefined,
      platform: typeof parsed.platform === "string" ? parsed.platform : undefined,
      segment: parsed.segment,
      volumeTier: parsed.volumeTier,
    };
  } catch {
    return null;
  }
};

const readRawAnswers = (): Record<string, unknown> | null => {
  try {
    const raw = sessionStorage.getItem("quizAnswersRaw");
    if (!raw) return null;
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return null;
  }
};

// The 5-question US assessment no longer asks for transaction size or
// location, and "Paying out sellers" sets a feature rather than a priority.
const isQuizComplete = (a: QuizAnswers) =>
  Boolean(a.salesChannel && a.businessType && a.monthlyVolume && a.location && (a.priorities?.length || a.features?.length));

// Optional, for the savings estimate in the results email. Values match
// FLAT_RATE_PROCESSORS in supabase/functions/submit-assessment/results.ts and
// are sent as they are; only the last two have friendlier labels.
const OTHER_PROCESSOR = "Another processor";
const NO_PROCESSOR = "Not taking payments yet";
const CURRENT_PROCESSOR_OPTIONS: { value: string; label: string }[] = [
  { value: "Stripe", label: "Stripe" },
  { value: "Square", label: "Square" },
  { value: "PayPal", label: "PayPal" },
  { value: "Shopify Payments", label: "Shopify Payments" },
  { value: "Clover / Fiserv", label: "Clover / Fiserv" },
  { value: "Authorize.net", label: "Authorize.net" },
  { value: OTHER_PROCESSOR, label: "Other" },
  { value: NO_PROCESSOR, label: "I don't have one yet" },
];

/** The processor answer from an older version of the assessment, if valid. */
const storedCurrentProcessor = (raw: Record<string, unknown> | null): string => {
  const value = raw?.currentProcessor;
  return typeof value === "string" && CURRENT_PROCESSOR_OPTIONS.some((o) => o.value === value) ? value : "";
};

// The problem answers (last question), as the benefit the visitor is after.
const CHALLENGE_PRIORITIES: Record<string, string> = {
  "Fees are too high": "Lower fees",
  "Account frozen, restricted or funds held": "A stable account",
  "Declined or turned away by providers": "A processor that fits your business",
  "Chargebacks or fraud": "Fewer chargebacks and less fraud",
  "Slow payouts": "Faster payouts",
  "Failed recurring payments": "Reliable recurring billing",
  "Paying out sellers": "Paying out sellers",
  "Starting out and need my first provider": "Choosing your first processor",
};

interface Guide { tag: string; title: string; href: string; action: string }

const SWITCHING_GUIDE: Guide = { tag: "Switching guide", title: "When, why and how to switch payment processors", href: "/switch-payment-provider", action: "Read guide" };
const FEES_GUIDE: Guide = { tag: "Fees & costs", title: "Hidden payment processor fees to watch for", href: "/insights/hidden-payment-processor-fees", action: "Read article" };
const STRIPE_GUIDE: Guide = { tag: "Provider alternatives", title: "Best Stripe alternatives for US businesses", href: "/insights/stripe-alternatives", action: "Read article" };
// Published articles about a specific current processor; Stripe's is the default.
const PROVIDER_GUIDES: Record<string, Guide> = {
  Square: { tag: "Provider alternatives", title: "Square alternatives with real US pricing", href: "/insights/square-alternatives", action: "Read article" },
  "Clover / Fiserv": { tag: "Provider pricing", title: "Clover pricing and fees explained", href: "/insights/fiserv-clover-pricing-explained", action: "Read article" },
};

const normalizeName = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

/** True when the visitor's processor is the one we recommend. */
const isSameProcessor = (current: string, recommended: string) => {
  const target = normalizeName(recommended);
  return normalizeName(current) === target || current.split("/").some((part) => normalizeName(part) === target);
};

type Market = "UK" | "US";

const readStoredMarket = (): Market => {
  try {
    const raw = sessionStorage.getItem("quizMarket");
    if (raw === "US") return "US";
    return "UK";
  } catch {
    return "UK";
  }
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Mirror the server-side checks in submit-assessment.
const emailError = (email: string): string | undefined => {
  const mail = email.trim();
  if (!mail) return "Email is required.";
  if (!EMAIL_PATTERN.test(mail) || mail.length > 254) return "Please enter a valid email address.";
  return undefined;
};

const nameError = (fullName: string): string | undefined => {
  const name = fullName.trim();
  if (!name) return "Name is required.";
  if (name.length < 2 || /^[0-9]+$/.test(name)) return "Please enter your name.";
  return undefined;
};

// ---------------------------------------------------------------------------
// Preview
// ---------------------------------------------------------------------------

interface ResultPreview {
  segment: QuizSegment;
  providerName: string;
}

const SEGMENTS = Object.keys(SEGMENT_LABELS) as QuizSegment[];
const toSegment = (value: unknown): QuizSegment =>
  SEGMENTS.includes(value as QuizSegment) ? (value as QuizSegment) : "unknown";

/**
 * Accepts the preview the function now returns, or (until the new version of
 * quiz-recommendation is deployed) takes the name from the full
 * recommendation it used to return. Only the name is ever shown.
 */
const toPreview = (data: unknown, segmentValue: unknown): ResultPreview | null => {
  const d = (data ?? {}) as {
    preview?: { segment?: unknown; providerName?: unknown };
    recommendation?: { bestMatch?: { name?: unknown } };
  };
  const name = d.preview?.providerName ?? d.recommendation?.bestMatch?.name;
  if (typeof name !== "string" || !name) return null;
  return { segment: toSegment(d.preview?.segment ?? segmentValue), providerName: name };
};

// The loader after the last question: each step ticks off in turn. 16 is the
// number of processors in supabase/functions/_shared/recommendationEngine.ts
// that take US businesses; update it if the roster changes.
const LOADER_STEPS = [
  "Checking your industry's risk profile",
  "Matching your monthly volume to processor minimums",
  "Comparing your risk, volume and location against 16 US processors",
  "Ruling out providers likely to turn you down",
  "Picking your top match",
];
const LOADER_STEP_MS = 900;

type Stage = "form" | "sent";

const SUBMIT_FAILED = "We couldn't send that just now. Check your connection and try again.";

const Recommendation = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const startedFromQuizRef = useRef(searchParams.get("fromQuiz") === "true");
  const [showLoader, setShowLoader] = useState(() => startedFromQuizRef.current);
  const [loaderStep, setLoaderStep] = useState(0);
  const [answers] = useState<QuizAnswers | null>(() => readStoredAnswers());
  const [rawAnswers] = useState<Record<string, unknown> | null>(() => readRawAnswers());
  const [market] = useState<Market>(() => readStoredMarket());

  const [preview, setPreview] = useState<ResultPreview | null>(null);
  const [previewState, setPreviewState] = useState<"loading" | "ready" | "failed">("loading");

  // Email-only form for the full breakdown
  const [stage, setStage] = useState<Stage>("form");
  const [email, setEmail] = useState("");
  const [currentProcessor, setCurrentProcessor] = useState(() => storedCurrentProcessor(rawAnswers));
  const [otherProcessor, setOtherProcessor] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitFailed, setSubmitFailed] = useState(false);
  const [emailErr, setEmailErr] = useState<string | undefined>();
  const [touched, setTouched] = useState(false);
  const resultsSentRef = useRef<HTMLDivElement>(null);

  // "Find and onboard me" request
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [onboardingSent, setOnboardingSent] = useState(false);
  const [onbSubmitting, setOnbSubmitting] = useState(false);
  const [onbFailed, setOnbFailed] = useState(false);
  const [onbTouched, setOnbTouched] = useState(false);
  const [onbName, setOnbName] = useState("");
  const [onbEmail, setOnbEmail] = useState("");
  const [onbPhone, setOnbPhone] = useState("");
  const [onbBusiness, setOnbBusiness] = useState("");
  const [onbWebsite, setOnbWebsite] = useState(() =>
    typeof rawAnswers?.businessWebsite === "string" ? rawAnswers.businessWebsite : ""
  );
  const [onbNotes, setOnbNotes] = useState("");
  const onbNameRef = useRef<HTMLInputElement>(null);
  const onboardingSentRef = useRef<HTMLDivElement>(null);

  const quizComplete = answers ? isQuizComplete(answers) : false;
  const challenges = Array.isArray(rawAnswers?.challenges)
    ? (rawAnswers.challenges as unknown[]).filter((c): c is string => typeof c === "string")
    : [];

  useEffect(() => {
    initializeSessionTracking();
    if (!answers || !quizComplete) {
      router.replace("/assessment?start=true");
    }
  }, [answers, quizComplete, router]);

  useEffect(() => {
    if (!startedFromQuizRef.current) {
      setShowLoader(false);
      return;
    }
    // Drop ?fromQuiz so a refresh or a shared link does not replay the loader.
    // router and pathname are both stable, so this effect runs once rather than
    // re-firing after the navigation it performs.
    const next = new URLSearchParams(window.location.search);
    next.delete("fromQuiz");
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    // Tick through the steps, then hold on the last one ticked for a moment.
    const timers = LOADER_STEPS.map((_, i) =>
      setTimeout(() => setLoaderStep(i + 1), (i + 1) * LOADER_STEP_MS)
    );
    timers.push(setTimeout(() => setShowLoader(false), LOADER_STEPS.length * LOADER_STEP_MS + 400));
    return () => timers.forEach(clearTimeout);
  }, [router, pathname]);

  // Fetch the preview while the loader is still showing.
  useEffect(() => {
    if (!answers || !quizComplete) return;
    let cancelled = false;
    (async () => {
      let p: ResultPreview | null = null;
      try {
        const { data, error } = await supabase.functions.invoke("quiz-recommendation", {
          body: { ...answers, preview: true },
        });
        if (!error) p = toPreview(data, answers.segment);
      } catch (err) {
        console.error("Assessment preview failed:", err);
      }
      if (cancelled) return;
      setPreview(p);
      setPreviewState(p ? "ready" : "failed");
      trackEvent("assessment_preview_view", {
        segment: answers.segment,
        has_preview: !!p,
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [answers, quizComplete]);

  // Move focus to a confirmation once it replaces the form the visitor used.
  useEffect(() => {
    if (stage === "sent" && !onboardingSent) resultsSentRef.current?.focus();
  }, [stage, onboardingSent]);
  useEffect(() => {
    if (onboardingSent) onboardingSentRef.current?.focus();
  }, [onboardingSent]);
  useEffect(() => {
    if (onboardingOpen) onbNameRef.current?.focus();
  }, [onboardingOpen]);

  if (!answers || !quizComplete) return null;

  // "Other" sends the name the visitor typed, when they typed one.
  const processorToSend =
    currentProcessor === OTHER_PROCESSOR && otherProcessor.trim() ? otherProcessor.trim() : currentProcessor;

  const submit = async (body: Record<string, unknown>) => {
    const { data, error } = await supabase.functions.invoke("submit-assessment", {
      body: { market, answers, ...body, _honeypot: honeypot },
    });
    if (error || !data?.success) throw error ?? new Error(data?.error ?? "submit-assessment failed");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    setTouched(true);
    const err = emailError(email);
    setEmailErr(err);
    if (err) return;

    setIsSubmitting(true);
    setSubmitFailed(false);
    trackEvent("advisory_form_submit");

    try {
      await submit({
        intent: "results",
        email: email.trim(),
        raw: { ...(rawAnswers ?? {}), currentProcessor: processorToSend },
      });
      if (!honeypot) {
        // The real conversion: an email was accepted and the lead was saved.
        // Reaching the last question fires assessment_questions_complete in
        // Quiz.tsx instead, so GA's "assessment_complete" key event counts
        // leads, not people who answered the questions and left.
        trackEvent("assessment_complete", { segment: answers.segment, market });
      }
      setStage("sent");
      // Prefill the onboarding offer.
      setOnbEmail((prev) => prev || email.trim());
    } catch (err) {
      // Logged server-side and here; the visitor keeps what they entered and
      // can try again.
      console.error("Assessment submission failed:", err);
      trackFormError("assessment", err);
      setSubmitFailed(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const onbErrors = {
    name: nameError(onbName),
    email: emailError(onbEmail),
  };

  const handleOnboardingSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (onbSubmitting) return;
    setOnbTouched(true);
    if (onbErrors.name || onbErrors.email) return;

    const afterResults = stage === "sent";
    setOnbSubmitting(true);
    setOnbFailed(false);
    trackEvent("onboarding_request_submit", { segment: answers.segment, after_results: afterResults });
    try {
      await submit({
        intent: "onboarding",
        fullName: onbName.trim(),
        email: onbEmail.trim(),
        // Already emailed their results at this address: don't send them twice.
        skipResultsEmail: afterResults && onbEmail.trim().toLowerCase() === email.trim().toLowerCase(),
        raw: {
          ...(rawAnswers ?? {}),
          currentProcessor: processorToSend,
          businessWebsite: onbWebsite.trim(),
        },
        contact: {
          phone: onbPhone.trim(),
          businessName: onbBusiness.trim(),
          notes: onbNotes.trim(),
        },
      });
      // Counted as a lead only if it is their first submission.
      if (!honeypot && !afterResults) {
        trackEvent("assessment_complete", { segment: answers.segment, market });
      }
      setOnboardingSent(true);
      if (!afterResults) setEmail(onbEmail.trim());
      setStage("sent");
    } catch (err) {
      console.error("Onboarding request failed:", err);
      trackFormError("assessment", err);
      setOnbFailed(true);
    } finally {
      setOnbSubmitting(false);
    }
  };

  const openOnboarding = () => {
    // Reuse the email from the breakdown form if one was typed.
    if (!onbEmail && !emailError(email)) setOnbEmail(email.trim());
    setOnboardingOpen(true);
    trackEvent("onboarding_form_open", { segment: answers.segment, after_results: stage === "sent" });
  };

  if (showLoader) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-fade-up">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2 text-center">
            Finding your match
          </h2>
          <p className="text-muted-foreground mb-6 text-center">
            Scoring processors against your business
          </p>
          <div className="h-1.5 rounded-full bg-muted overflow-hidden mb-8">
            <div
              className="h-full bg-primary rounded-full transition-all duration-700 ease-out"
              style={{ width: `${Math.max(8, (loaderStep / LOADER_STEPS.length) * 100)}%` }}
            />
          </div>
          <ul className="space-y-4" aria-live="polite">
            {LOADER_STEPS.map((text, i) => {
              const done = i < loaderStep;
              const current = i === loaderStep;
              return (
                <li
                  key={text}
                  className={cn(
                    "flex items-start gap-3 transition-opacity duration-500",
                    done || current ? "opacity-100" : "opacity-30"
                  )}
                >
                  <span className="mt-0.5 flex w-5 h-5 shrink-0 items-center justify-center">
                    {done ? (
                      <Check className="w-5 h-5 text-primary" />
                    ) : current ? (
                      <Loader2 className="w-4 h-4 text-primary animate-spin" />
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground" />
                    )}
                  </span>
                  <span className={cn("text-left", done ? "text-muted-foreground" : "text-foreground", current && "font-medium")}>
                    {text}{current ? "…" : ""}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    );
  }

  // ── Copy that follows the current-processor choice ──
  const recommended = preview?.providerName ?? null;
  const current = currentProcessor === OTHER_PROCESSOR ? otherProcessor.trim() : currentProcessor;

  let currentNote = "Add yours to get a personalized comparison";
  let reportDescription = recommended
    ? `Why ${recommended} fits, potential savings and what to know before applying`
    : "Why your top match fits, potential savings and what to know before applying";
  if (current === NO_PROCESSOR) {
    currentNote = "Starting from scratch? We’ll help you choose";
    reportDescription = recommended
      ? `Why ${recommended} fits, expected costs and what to know before applying`
      : "Why your top match fits, expected costs and what to know before applying";
  } else if (current && recommended && isSameProcessor(current, recommended)) {
    currentNote = "You’re already using your top match";
    reportDescription = "See whether your current setup is still the right fit and what could be improved";
  } else if (current) {
    currentNote = "Included in your personalized breakdown";
    reportDescription = `Compare ${current} with ${recommended ?? "your top match"}, explore potential savings and get application guidance`;
  }

  const priorities = challenges.map((c) => CHALLENGE_PRIORITIES[c]).filter((p): p is string => Boolean(p));
  const guides = [SWITCHING_GUIDE, FEES_GUIDE, PROVIDER_GUIDES[currentProcessor] ?? STRIPE_GUIDE];

  return (
    <div className="cp-rec">
      <header className="cp-rec-header">
        <div className="cp-rec-wrap cp-rec-header-inner">
          <a href="/" className="cp-rec-brand" aria-label="ChosePayments home">
            <img src={LOGO.mark.src} alt="" width={LOGO.mark.width} height={LOGO.mark.height} style={IS_SEASONAL_LOGO ? { borderRadius: 6 } : undefined} />
            <span className="cp-logotype">Chose<em>Payments</em></span>
          </a>
          <a href="/" className="cp-rec-textlink">
            Back to home <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </header>

      <main>
        <section className="cp-rec-hero" aria-labelledby="result-heading">
          <div className="cp-rec-wrap">
            <div className="cp-rec-status-row cp-rec-narrow">
              <span className="cp-rec-status">
                <span className="cp-rec-status-check" aria-hidden="true"><Check className="w-3 h-3" strokeWidth={3} /></span>
                Assessment complete
              </span>
              <a href="/assessment?start=true" className="cp-rec-textlink">
                Retake assessment <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="cp-rec-intro">
              <h1 id="result-heading">Meet your match</h1>
              <p>Based on your answers, we&apos;ve found a processor worth exploring</p>
            </div>

            <div className="cp-rec-card">
              <div className="cp-rec-compare" role="group" aria-label="Compare processors">
                <div className="cp-rec-panel cp-rec-panel-current">
                  <label className="cp-rec-panel-label" htmlFor="currentProcessor">
                    Your current processor · Optional
                  </label>
                  <div className="cp-rec-select-shell">
                    <select
                      id="currentProcessor"
                      value={currentProcessor}
                      onChange={(e) => setCurrentProcessor(e.target.value)}
                      aria-describedby="currentProcessor-note"
                    >
                      <option value="">Choose your processor</option>
                      {CURRENT_PROCESSOR_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                  </div>
                  {currentProcessor === OTHER_PROCESSOR && (
                    <input
                      type="text"
                      className="cp-rec-input"
                      placeholder="Enter processor name"
                      aria-label="Other processor name"
                      maxLength={100}
                      value={otherProcessor}
                      onChange={(e) => setOtherProcessor(e.target.value)}
                    />
                  )}
                  <p className="cp-rec-note" id="currentProcessor-note">{currentNote}</p>
                </div>

                <div className="cp-rec-arrow" aria-hidden="true"><ArrowRight className="w-5 h-5" /></div>

                <div className="cp-rec-panel cp-rec-panel-match" aria-live="polite" aria-busy={previewState === "loading"}>
                  <div className="cp-rec-panel-label">
                    <Check className="w-3.5 h-3.5" strokeWidth={3} aria-hidden="true" /> Your top match
                  </div>
                  {previewState === "loading" ? (
                    <>
                      <div className="cp-rec-match-skeleton" aria-hidden="true" />
                      <span className="sr-only">Finding your top match</span>
                    </>
                  ) : preview ? (
                    <div className="cp-rec-match-name">{preview.providerName}</div>
                  ) : (
                    <div className="cp-rec-match-pending">Named in your free breakdown</div>
                  )}
                  <p className="cp-rec-note">Matched to your business needs</p>
                </div>
              </div>

              <div className="cp-rec-report">
                <h2>Get your free breakdown</h2>
                <p className="cp-rec-report-desc" aria-live="polite">{reportDescription}</p>

                {stage === "sent" ? (
                  <div className="cp-rec-success" role="status" tabIndex={-1} ref={resultsSentRef}>
                    <p>Your full breakdown is on its way</p>
                    <p>
                      Check your inbox{email ? <> at <strong>{email}</strong></> : null} in the next 5 minutes
                      for why this processor, how it fits your business and how we can help.
                    </p>
                  </div>
                ) : (
                  <form className="cp-rec-form" onSubmit={handleSubmit} noValidate>
                    <label htmlFor="email" className="cp-rec-field-label">Email address</label>
                    <div className="cp-rec-form-row">
                      <div>
                        <input
                          id="email"
                          type="email"
                          className="cp-rec-input"
                          autoComplete="email"
                          placeholder="you@company.com"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (touched) setEmailErr(emailError(e.target.value));
                          }}
                          aria-invalid={!!emailErr}
                          aria-describedby={emailErr ? "email-error" : undefined}
                          required
                        />
                        {emailErr && (
                          <p id="email-error" className="cp-rec-field-error">{emailErr}</p>
                        )}
                      </div>
                      <button type="submit" className="cp-rec-btn cp-rec-btn-primary" disabled={isSubmitting}>
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                            Sending
                          </>
                        ) : (
                          <>
                            Get my breakdown
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </>
                        )}
                      </button>
                    </div>
                    {/* Honeypot: hidden from people, filled in by bots. */}
                    <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                      <label htmlFor="company-website">Company website</label>
                      <input
                        id="company-website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>
                    {submitFailed && !isSubmitting && (
                      <p className="cp-rec-alert" role="alert">{SUBMIT_FAILED}</p>
                    )}
                    <p className="cp-rec-privacy">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" /> Free of charge · No spam
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ── Onboarding help: we find, apply and onboard for them ── */}
        <section className="cp-rec-help-section" aria-labelledby="help-heading">
          <div className="cp-rec-wrap">
            <div className="cp-rec-help">
              <div className="cp-rec-help-copy">
                <h2 id="help-heading">Want a hand with the switch?</h2>
                <p>We&apos;ll compare more providers, negotiate rates and help with the application and onboarding</p>
                {priorities.length > 0 && (
                  <p className="cp-rec-priority">
                    {priorities.length > 1 ? "Your priorities: " : "Your priority: "}
                    <strong>{priorities.join(" and ")}</strong>
                  </p>
                )}
              </div>
              {!onboardingSent && (
                <div className="cp-rec-help-actions">
                  <button
                    type="button"
                    className="cp-rec-btn cp-rec-btn-secondary"
                    onClick={() => (onboardingOpen ? setOnboardingOpen(false) : openOnboarding())}
                    aria-expanded={onboardingOpen}
                    aria-controls="onboarding-form"
                  >
                    Write to us <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className="cp-rec-textlink">
                    Prefer to talk? Book a 30-minute call
                  </a>
                </div>
              )}

              {onboardingSent ? (
                <div className="cp-rec-success" role="status" tabIndex={-1} ref={onboardingSentRef}>
                  <p>Thanks. We&apos;re on it</p>
                  <p>
                    We&apos;ll review your business, shortlist the processors that fit, and get in touch to walk you
                    through them. Your full breakdown is on its way by email too.
                  </p>
                </div>
              ) : onboardingOpen ? (
                <form id="onboarding-form" className="cp-rec-help-form" onSubmit={handleOnboardingSubmit} noValidate>
                  <div>
                    <label htmlFor="onbName" className="cp-rec-field-label">Name</label>
                    <input
                      id="onbName"
                      ref={onbNameRef}
                      className="cp-rec-input"
                      autoComplete="name"
                      placeholder="Your full name"
                      value={onbName}
                      onChange={(e) => setOnbName(e.target.value)}
                      aria-invalid={onbTouched && !!onbErrors.name}
                      aria-describedby={onbTouched && onbErrors.name ? "onbName-error" : undefined}
                      required
                    />
                    {onbTouched && onbErrors.name && <p id="onbName-error" className="cp-rec-field-error">{onbErrors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="onbEmail" className="cp-rec-field-label">Email address</label>
                    <input
                      id="onbEmail"
                      type="email"
                      className="cp-rec-input"
                      autoComplete="email"
                      placeholder="you@company.com"
                      value={onbEmail}
                      onChange={(e) => setOnbEmail(e.target.value)}
                      aria-invalid={onbTouched && !!onbErrors.email}
                      aria-describedby={onbTouched && onbErrors.email ? "onbEmail-error" : undefined}
                      required
                    />
                    {onbTouched && onbErrors.email && <p id="onbEmail-error" className="cp-rec-field-error">{onbErrors.email}</p>}
                  </div>
                  <div>
                    <label htmlFor="onbPhone" className="cp-rec-field-label">Phone <span className="cp-rec-optional">(optional)</span></label>
                    <input
                      id="onbPhone"
                      type="tel"
                      className="cp-rec-input"
                      autoComplete="tel"
                      placeholder="Best number to reach you"
                      value={onbPhone}
                      onChange={(e) => setOnbPhone(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="onbBusiness" className="cp-rec-field-label">Business name <span className="cp-rec-optional">(optional)</span></label>
                    <input
                      id="onbBusiness"
                      className="cp-rec-input"
                      autoComplete="organization"
                      placeholder="Your business"
                      value={onbBusiness}
                      onChange={(e) => setOnbBusiness(e.target.value)}
                    />
                  </div>
                  <div className="cp-rec-span">
                    <label htmlFor="onbWebsite" className="cp-rec-field-label">Website <span className="cp-rec-optional">(optional)</span></label>
                    <input
                      id="onbWebsite"
                      className="cp-rec-input"
                      inputMode="url"
                      autoComplete="url"
                      placeholder="yourbusiness.com"
                      value={onbWebsite}
                      onChange={(e) => setOnbWebsite(e.target.value)}
                    />
                  </div>
                  <div className="cp-rec-span">
                    <label htmlFor="onbNotes" className="cp-rec-field-label">What can we help with? <span className="cp-rec-optional">(optional)</span></label>
                    <textarea
                      id="onbNotes"
                      rows={3}
                      placeholder="e.g. Our processor froze our account last month and we need one that understands our industry."
                      value={onbNotes}
                      onChange={(e) => setOnbNotes(e.target.value)}
                    />
                  </div>
                  <div className="cp-rec-span cp-rec-help-submit">
                    <button type="submit" className="cp-rec-btn cp-rec-btn-primary" disabled={onbSubmitting}>
                      {onbSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          Sending
                        </>
                      ) : (
                        "Send message"
                      )}
                    </button>
                    <p className="cp-rec-privacy">Free. No commitment. A real person reviews every request.</p>
                  </div>
                  {onbFailed && !onbSubmitting && (
                    <p className="cp-rec-alert cp-rec-span" role="alert">{SUBMIT_FAILED}</p>
                  )}
                </form>
              ) : null}
            </div>
          </div>
        </section>

        <section className="cp-rec-guides" aria-labelledby="guides-heading">
          <div className="cp-rec-wrap">
            <div className="cp-rec-guides-intro">
              <div>
                <h2 id="guides-heading">Before you make the switch</h2>
                <p>Make an informed decision about your next processor</p>
              </div>
              <Link href="/insights" className="cp-rec-textlink">
                View all insights <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="cp-rec-guide-grid">
              {guides.map((guide, i) => (
                <Link
                  key={guide.href}
                  href={guide.href}
                  className={cn("cp-rec-guide", i === 0 && "cp-rec-guide-featured")}
                >
                  <span className="cp-rec-guide-tag">{guide.tag}</span>
                  <h3>{guide.title}</h3>
                  <span className="cp-rec-guide-read">
                    {guide.action} <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer variant="simple" />
    </div>
  );
};

export default Recommendation;
