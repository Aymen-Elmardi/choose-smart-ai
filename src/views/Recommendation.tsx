'use client'
import { useState, useRef, useEffect } from "react";
import { LOGO, IS_SEASONAL_LOGO } from "@/lib/brand";
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Check, ArrowRight, Loader2, Calendar, Handshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import type { QuizAnswers, QuizSegment } from "@/types/quiz";
import { SEGMENT_LABELS } from "@/lib/quiz/quizSegment";
import { initializeSessionTracking } from "@/lib/sessionTracking";
import { trackEvent, trackFormError } from "@/lib/analytics";
import { BOOKING_URL } from "@/lib/booking";
import { getLeadAttribution } from "@/lib/leadAttribution";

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

// Optional, for the savings estimate in the results email. Names match
// FLAT_RATE_PROCESSORS in supabase/functions/submit-assessment/results.ts.
const CURRENT_PROCESSOR_OPTIONS = [
  "Stripe",
  "Square",
  "PayPal",
  "Shopify Payments",
  "Clover / Fiserv",
  "Authorize.net",
  "Another processor",
  "Not taking payments yet",
];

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

const SubmitError = ({ className }: { className?: string }) => (
  <p role="alert" className={cn("text-sm text-destructive", className)}>
    Something went wrong and your details were not sent. Please try again, or email us at{" "}
    <a href="mailto:hello@chosepayments.com" className="underline">hello@chosepayments.com</a>.
  </p>
);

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
  const [currentProcessor, setCurrentProcessor] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailErr, setEmailErr] = useState<string | undefined>();
  const [touched, setTouched] = useState(false);
  const [submitFailed, setSubmitFailed] = useState(false);

  // "Find and onboard me" request
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [onboardingSent, setOnboardingSent] = useState(false);
  const [onbSubmitting, setOnbSubmitting] = useState(false);
  const [onbTouched, setOnbTouched] = useState(false);
  const [onbFailed, setOnbFailed] = useState(false);
  const [onbName, setOnbName] = useState("");
  const [onbEmail, setOnbEmail] = useState("");
  const [onbPhone, setOnbPhone] = useState("");
  const [onbBusiness, setOnbBusiness] = useState("");
  const [onbWebsite, setOnbWebsite] = useState(() =>
    typeof rawAnswers?.businessWebsite === "string" ? rawAnswers.businessWebsite : ""
  );
  const [onbNotes, setOnbNotes] = useState("");
  const onboardingRef = useRef<HTMLDivElement>(null);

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

  if (!answers || !quizComplete) return null;

  const submit = async (body: Record<string, unknown>) => {
    const { data, error } = await supabase.functions.invoke("submit-assessment", {
      body: { market, answers, attribution: getLeadAttribution(), ...body, _honeypot: honeypot },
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
        raw: { ...(rawAnswers ?? {}), currentProcessor },
      });
      if (!honeypot) {
        // The real conversion: an email was accepted and the lead was saved.
        // Reaching the last question fires assessment_questions_complete in
        // Quiz.tsx instead, so GA's "assessment_complete" key event counts
        // leads, not people who answered the questions and left.
        trackEvent("assessment_complete", { segment: answers.segment, market });
      }
      setStage("sent");
      // Prefill the onboarding offer on the thank-you screen.
      setOnbEmail((prev) => prev || email.trim());
      window.scrollTo(0, 0);
    } catch (err) {
      // Stay on the form so the visitor can try again.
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
          currentProcessor,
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
      window.scrollTo(0, 0);
    } catch (err) {
      console.error("Onboarding request failed:", err);
      trackFormError("assessment", err);
      setOnbFailed(true);
    } finally {
      setOnbSubmitting(false);
    }
  };

  const openOnboarding = () => {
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

  const inputClass = "h-14 text-base px-4 rounded-xl border-border/60 focus:border-primary focus:ring-primary/20";

  // ── "Find and onboard me" card, offered before and after the email form ──
  const onboardingCard = (
    <div ref={onboardingRef}>
      <Card className="border border-border bg-card">
        <CardContent className="p-6 md:p-8">
          <div className="flex items-start gap-4">
            <div className="hidden sm:flex shrink-0 items-center justify-center w-11 h-11 rounded-full bg-primary/10">
              <Handshake className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg md:text-xl font-semibold text-foreground mb-2">
                Want us to find and onboard you with the right processor?
              </h2>
              <p className="text-muted-foreground mb-4">
                We'll explore more providers for you, shortlist the ones that will approve you and
                {challenges.length > 0 ? " fix the problems you told us about" : " solve your problems"},
                then handle the application and onboarding. A processor that actually fits, not just another payment provider.
              </p>
              {challenges.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-5">
                  {challenges.map((c) => (
                    <span key={c} className="text-xs font-medium rounded-full border border-border bg-muted/50 px-3 py-1 text-foreground">
                      {c}
                    </span>
                  ))}
                </div>
              )}

              {!onboardingOpen ? (
                <Button variant="outline" size="lg" onClick={openOnboarding}>
                  Get help finding my processor
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <form onSubmit={handleOnboardingSubmit} noValidate className="space-y-4 animate-fade-up">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="onbName">Name <span className="text-destructive">*</span></Label>
                      <Input
                        id="onbName"
                        autoComplete="name"
                        placeholder="Your full name"
                        value={onbName}
                        onChange={(e) => setOnbName(e.target.value)}
                        aria-invalid={onbTouched && !!onbErrors.name}
                        aria-describedby={onbTouched && onbErrors.name ? "onbName-error" : undefined}
                        className={cn(inputClass, onbTouched && onbErrors.name && "border-destructive")}
                      />
                      {onbTouched && onbErrors.name && <p id="onbName-error" className="text-sm text-destructive">{onbErrors.name}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="onbEmail">Email <span className="text-destructive">*</span></Label>
                      <Input
                        id="onbEmail"
                        type="email"
                        autoComplete="email"
                        placeholder="you@company.com"
                        value={onbEmail}
                        onChange={(e) => setOnbEmail(e.target.value)}
                        aria-invalid={onbTouched && !!onbErrors.email}
                        aria-describedby={onbTouched && onbErrors.email ? "onbEmail-error" : undefined}
                        className={cn(inputClass, onbTouched && onbErrors.email && "border-destructive")}
                      />
                      {onbTouched && onbErrors.email && <p id="onbEmail-error" className="text-sm text-destructive">{onbErrors.email}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="onbPhone">Phone <span className="font-normal text-muted-foreground">(optional)</span></Label>
                      <Input
                        id="onbPhone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="Best number to reach you"
                        value={onbPhone}
                        onChange={(e) => setOnbPhone(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="onbBusiness">Business name <span className="font-normal text-muted-foreground">(optional)</span></Label>
                      <Input
                        id="onbBusiness"
                        autoComplete="organization"
                        placeholder="Your business"
                        value={onbBusiness}
                        onChange={(e) => setOnbBusiness(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="onbWebsite">Website <span className="font-normal text-muted-foreground">(optional)</span></Label>
                    <Input
                      id="onbWebsite"
                      inputMode="url"
                      autoComplete="url"
                      placeholder="yourbusiness.com"
                      value={onbWebsite}
                      onChange={(e) => setOnbWebsite(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="onbNotes">What's not working with payments today? <span className="font-normal text-muted-foreground">(optional)</span></Label>
                    <Textarea
                      id="onbNotes"
                      rows={3}
                      placeholder="e.g. Our processor froze our account last month and we need one that understands our industry."
                      value={onbNotes}
                      onChange={(e) => setOnbNotes(e.target.value)}
                      className="text-base rounded-xl border-border/60"
                    />
                  </div>
                  <div className="pt-2">
                    {onbFailed && <SubmitError className="mb-3" />}
                    <Button type="submit" variant="hero" size="lg" disabled={onbSubmitting}>
                      {onbSubmitting ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          Find and onboard my processor
                          <ArrowRight className="w-5 h-5" />
                        </>
                      )}
                    </Button>
                    <p className="mt-3 text-sm text-muted-foreground">
                      Free. No commitment. A real person reviews every request.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <a href="/" className="flex items-center gap-2" aria-label="ChosePayments home">
              <img src={LOGO.mark.src} alt="" width={LOGO.mark.width} height={LOGO.mark.height} className={`h-7 w-auto${IS_SEASONAL_LOGO ? " rounded-md" : ""}`} />
              <span className="cp-logotype">Chose<em>Payments</em></span>
            </a>
            <a href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Back to Home
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 md:py-12">
        {stage === "sent" ? (
          /* ── THANK YOU ── */
          <div className="space-y-8">
            <Card className="border border-primary/30 bg-primary/5 animate-fade-up">
              <CardContent className="p-8 md:p-10">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                    <Check className="w-8 h-8 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground mb-3 max-w-lg mx-auto">
                    {onboardingSent ? "Thanks. We're on it." : "Your full breakdown is on its way."}
                  </h2>
                  <p className="text-muted-foreground max-w-lg mx-auto">
                    {onboardingSent ? (
                      "We'll review your business, shortlist the processors that fit, and get in touch to walk you through them. Your full breakdown is on its way by email too."
                    ) : (
                      <>
                        Check your inbox
                        {email ? <> at <span className="font-medium text-foreground">{email}</span></> : null} in the
                        next 5 minutes for why this processor, how it fits your business and how we can help.
                      </>
                    )}
                  </p>
                </div>

                <div className="text-center pt-6 mt-6 border-t border-border">
                  <a
                    href={BOOKING_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
                  >
                    <Calendar className="w-4 h-4" />
                    Prefer to talk? Book a 30-minute call
                  </a>
                </div>
              </CardContent>
            </Card>

            {!onboardingSent && <div className="animate-fade-up animation-delay-100">{onboardingCard}</div>}
          </div>
        ) : (
          <>
            <div className="text-center mb-8 animate-fade-up">
              <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                Your results are ready
              </h1>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Based on your answers, this is the processor we'd pick for your business.
              </p>
            </div>

            {/* ── Result preview + email capture ── */}
            <div className="animate-fade-up animation-delay-100">
              <Card className="border-2 border-primary/40 shadow-md overflow-hidden">
                <CardContent className="p-0">
                  {/* Top match + email form */}
                  <div className="p-6 md:p-8 bg-card">
                    {previewState === "loading" ? (
                      <div className="flex items-center justify-center gap-3 py-6 text-muted-foreground">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Finding your top match
                      </div>
                    ) : (
                      <div className="text-center">
                        <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-2">
                          Your top match
                        </p>
                        <p className="text-3xl md:text-4xl font-bold text-primary mb-4">
                          {preview?.providerName ?? "We've found your best fit"}
                        </p>
                        <p className="text-muted-foreground max-w-lg mx-auto">
                          But is it right for you? Get your free breakdown: why{" "}
                          {preview?.providerName ?? "it"} fits your business, the providers likely to turn you
                          down, and how we can get you approved.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="p-6 md:p-8 bg-primary/5 border-t border-primary/20">
                    <form onSubmit={handleSubmit} noValidate>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="email" className="text-sm font-medium text-foreground">
                            Where should we send it? <span className="text-destructive">*</span>
                          </Label>
                          <div className="flex flex-col sm:flex-row gap-3">
                            <Input
                              id="email"
                              type="email"
                              autoComplete="email"
                              placeholder="you@company.com"
                              value={email}
                              onChange={(e) => {
                                setEmail(e.target.value);
                                if (touched) setEmailErr(emailError(e.target.value));
                              }}
                              aria-invalid={!!emailErr}
                              aria-describedby={emailErr ? "email-error" : undefined}
                              className={cn(inputClass, "flex-1 bg-background", emailErr && "border-destructive focus:border-destructive")}
                              required
                            />
                            <Button type="submit" variant="hero" size="xl" disabled={isSubmitting}>
                              {isSubmitting ? (
                                <>
                                  <Loader2 className="w-5 h-5 animate-spin" />
                                  Sending...
                                </>
                              ) : (
                                <>
                                  Send my breakdown
                                  <ArrowRight className="w-5 h-5" />
                                </>
                              )}
                            </Button>
                          </div>
                          {emailErr && (
                            <p id="email-error" className="text-sm text-destructive">{emailErr}</p>
                          )}
                          {submitFailed && <SubmitError />}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="currentProcessor" className="text-sm font-medium text-foreground">
                            Who processes your payments now? <span className="font-normal text-muted-foreground">(optional, for a savings estimate)</span>
                          </Label>
                          <select
                            id="currentProcessor"
                            value={currentProcessor}
                            onChange={(e) => setCurrentProcessor(e.target.value)}
                            className={cn(inputClass, "w-full border bg-background text-foreground")}
                          >
                            <option value="">Choose one</option>
                            {CURRENT_PROCESSOR_OPTIONS.map((name) => (
                              <option key={name} value={name}>{name}</option>
                            ))}
                          </select>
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
                      </div>
                      <p className="mt-3 text-sm text-muted-foreground">Free. No spam. One email with your results.</p>
                    </form>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* ── Explore more providers / onboarding help ── */}
            <div className="mt-8 animate-fade-up animation-delay-200">
              {onboardingCard}
            </div>

            {/* Retake + booking */}
            <div className="text-center mt-10 animate-fade-up animation-delay-200 space-y-4">
              <div>
                <p className="text-muted-foreground mb-4">Need to change your answers?</p>
                <a href="/assessment?start=true" className="text-primary font-medium hover:underline">
                  Retake assessment →
                </a>
              </div>
              <div className="pt-2">
                <a
                  href={BOOKING_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors font-medium"
                >
                  <Calendar className="w-4 h-4" />
                  Prefer to talk? Book a 30-minute call
                </a>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Recommendation;
