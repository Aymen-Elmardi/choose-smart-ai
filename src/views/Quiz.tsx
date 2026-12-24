'use client'
import { useState, useEffect, useCallback, useRef } from "react";
import { LOGO, IS_SEASONAL_LOGO } from "@/lib/brand";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, ArrowLeft, Check, ChevronDown, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import InsightTransition from "@/components/InsightTransition";

// Import from modular quiz architecture
import type { QuizAnswers, Market } from "@/types/quiz";
import { INITIAL_QUIZ_ANSWERS } from "@/types/quiz";
import {
  getQuestions,
  getQuestionCount,
  pruneAnswers,
  isPlausibleWebsite,
  normalizeWebsite,
} from "@/lib/quiz/quizQuestions";
import {
  mapSalesChannelToFlags,
  mapMonthlyVolume,
  mapBusinessType,
  mapBusinessModel,
  mapChallenges,
} from "@/lib/quiz/quizAnswerMappers";
import { getActiveMicroInsight } from "@/lib/quiz/quizMicroInsights";
import { deriveSegment, deriveVolumeTier } from "@/lib/quiz/quizSegment";
import { initializeSessionTracking, markQuizStart } from "@/lib/sessionTracking";
import { trackEvent } from "@/lib/analytics";

// Hover highlight only where there is a real pointer. On a phone the hover state
// of a tap sticks, and lands on whichever option the next question puts under
// the finger, so that option looked already chosen.
const HOVER_OPTION = "[@media(hover:hover)]:hover:border-primary/50 [@media(hover:hover)]:hover:bg-primary/5";

const Quiz = () => {
  const router = useRouter();
  // Always start at Question 1 (no intro screen)
  const [currentStep, setCurrentStep] = useState(1);
  const [answers, setAnswers] = useState<QuizAnswers>(INITIAL_QUIZ_ANSWERS);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [websiteInput, setWebsiteInput] = useState("");
  const [websiteError, setWebsiteError] = useState("");
  
  // Insight transition state
  const [showInsightTransition, setShowInsightTransition] = useState(false);
  const [pendingInsightText, setPendingInsightText] = useState<string | null>(null);
  const [pendingAdvance, setPendingAdvance] = useState<(() => void) | null>(null);

  // Every assessment is a US business now (owner decision, 2026-10-29); the
  // results email uses this for dollar amounts.
  const market: Market = "US";

  // assessment_start is sent once, on the first answer: opening the page is
  // already counted by assessment_question_view with question_number 1.
  const assessmentStartFired = useRef(false);
  const trackStart = () => {
    if (assessmentStartFired.current) return;
    assessmentStartFired.current = true;
    trackEvent("assessment_start");
  };

  // Initialize session tracking and mark quiz start when component mounts
  useEffect(() => {
    initializeSessionTracking();
    window.scrollTo(0, 0);
    markQuizStart();
  }, []);

  // Update SEO metadata
  useEffect(() => {
    document.title = "Payment Advisory Assessment | ChosePayments";
    
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.setAttribute("name", "description");
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute(
      "content",
      "Complete a short assessment and receive independent payment advice tailored to your business. No automated recommendations. Human-reviewed guidance."
    );

    return () => {
      document.title = "ChosePayments - Independent Payment Advisory";
    };
  }, []);

  const questionCount = getQuestionCount(answers);
  // Progress: questions only (no welcome step)
  const progress = (currentStep / questionCount) * 100;

  const handleOptionSelect = (
    questionId: string,
    option: string,
    multiSelect?: boolean,
    maxSelect?: number
  ) => {
    trackStart();
    let updatedAnswers = { ...answers };

    // Handle sales channel with explicit flag mapping
    if (questionId === "salesChannel") {
      const flags = mapSalesChannelToFlags(option);
      updatedAnswers = {
        ...updatedAnswers,
        salesChannel: option,
        needsOnline: flags.needsOnline,
        needsInPerson: flags.needsInPerson,
        // The marketplace flag comes from the business question, not this one.
        needsMarketplace: updatedAnswers.needsMarketplace,
      };
    }
    // One answer sets the platform and business type the segment logic reads
    else if (questionId === "businessModel") {
      const model = mapBusinessModel(option);
      updatedAnswers.businessModel = option;
      updatedAnswers.platform = model?.platform ?? "";
      updatedAnswers.businessType = model?.businessType ?? "";
      updatedAnswers.needsMarketplace = !!model?.marketplace;
    }
    // Handle multi-select with max limit
    else if (multiSelect) {
      const currentValues = answers[questionId as keyof QuizAnswers] as string[];
      let newValues: string[];

      if (currentValues.includes(option)) {
        newValues = currentValues.filter((v) => v !== option);
      } else {
        // Enforce max selection limit
        if (maxSelect && currentValues.length >= maxSelect) {
          // Replace oldest selection
          newValues = [...currentValues.slice(1), option];
        } else {
          newValues = [...currentValues, option];
        }
      }
      (updatedAnswers as any)[questionId] = newValues;
    }
    // Handle all other single-select options
    else {
      (updatedAnswers as any)[questionId] = option;
    }

    // An earlier answer can rule out a later one (back to question 1, switch
    // from online to in person): drop what no longer fits.
    updatedAnswers = pruneAnswers(updatedAnswers);

    // Recompute derived segmentation + volume tier on every answer change
    updatedAnswers.segment = deriveSegment(updatedAnswers);
    updatedAnswers.volumeTier = deriveVolumeTier(updatedAnswers.monthlyVolume);

    setAnswers(updatedAnswers);

    // For single-select questions, auto-advance (with insight transition if applicable)
    if (!multiSelect) {
      // Check if this answer triggers a micro-insight
      const insightText = getActiveMicroInsight(questionId, option);

      const advanceToNext = () => {
        // Recalculate questions based on the updated answers to ensure correct navigation
        const questions = getQuestions(updatedAnswers);
        const currentQuestionIndex = questions.findIndex((q) => q.id === questionId);
        const isLastQuestion = currentQuestionIndex === questions.length - 1;
        
        if (isLastQuestion) {
          trackEvent("assessment_questions_complete", { segment: updatedAnswers.segment });
          // OPTIMISTIC: Navigate immediately, save in background
          router.push("/recommendation?fromQuiz=true");
          // Prepare engine-compatible answers
          const engineAnswers = prepareEngineAnswers(updatedAnswers);
          sessionStorage.setItem("quizAnswers", JSON.stringify(engineAnswers));
          sessionStorage.setItem("quizAnswersRaw", JSON.stringify(updatedAnswers));
          sessionStorage.setItem("quizMarket", market);
        } else {
          // Find the next question index in the updated question list
          const nextQuestionIndex = currentQuestionIndex + 1;
          // Set step to the next question's position (1-indexed)
          setCurrentStep(nextQuestionIndex + 1);
        }
      };

      if (insightText) {
        // Show insight transition screen instead of inline delay
        setPendingInsightText(insightText);
        setPendingAdvance(() => advanceToNext);
        setShowInsightTransition(true);
      } else {
        advanceToNext();
      }
    }
  };

  const handleDropdownSelect = (questionId: string, value: string) => {
    trackStart();
    const updatedAnswers = pruneAnswers({ ...answers, [questionId]: value });
    // Recompute derived segmentation (industry dropdown drives high-risk routing)
    updatedAnswers.segment = deriveSegment(updatedAnswers);
    updatedAnswers.volumeTier = deriveVolumeTier(updatedAnswers.monthlyVolume);
    setAnswers(updatedAnswers);
    setDropdownOpen(false);

    // Auto-advance after dropdown selection
    const questions = getQuestions(updatedAnswers);
    const currentQuestionIndex = questions.findIndex((q) => q.id === questionId);
    const isLastQuestion = currentQuestionIndex === questions.length - 1;

    if (isLastQuestion) {
          trackEvent("assessment_questions_complete", { segment: updatedAnswers.segment });
          router.push("/recommendation?fromQuiz=true");
          const engineAnswers = prepareEngineAnswers(updatedAnswers);
          sessionStorage.setItem("quizAnswers", JSON.stringify(engineAnswers));
          sessionStorage.setItem("quizAnswersRaw", JSON.stringify(updatedAnswers));
          sessionStorage.setItem("quizMarket", market);
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  // Prepare answers for the engine (map to expected format)
  const prepareEngineAnswers = (ans: QuizAnswers) => {
    // Map salesChannel to engine format
    let engineSalesChannel = ans.salesChannel;
    if (ans.salesChannel === "In person only") {
      engineSalesChannel = "In person";
    } else if (ans.salesChannel === "Online and in person") {
      engineSalesChannel = "Both online and in person";
    } else if (ans.salesChannel === "Marketplace or platform") {
      engineSalesChannel = "Through a marketplace or platform";
    }

    const { priorities, features } = mapChallenges(ans.challenges ?? []);

    return {
      salesChannel: engineSalesChannel,
      businessType: mapBusinessType(ans.businessType),
      priorities,
      location: "US",
      monthlyVolume: mapMonthlyVolume(ans.monthlyVolume),
      // Not asked any more; the engine requires the field but does not score it.
      avgTransaction: "",
      features,
      // Platform & segmentation
      platform: ans.platform,
      segment: ans.segment,
      volumeTier: ans.volumeTier,
      // Additional metadata for lead capture
      industry: ans.industry,
      deliveryTimeline: ans.deliveryTimeline,
      buyingIntent: ans.buyingIntent,
      contactTime: ans.contactTime,
      terminalType: ans.terminalType,
      previousRestriction: ans.previousRestriction,
      businessModel: ans.businessModel,
      challenges: ans.challenges,
      // Segment-specific answers (no longer asked; kept for older sessions)
      currentProcessor: ans.currentProcessor,
      painPoints: ans.painPoints,
      marketplaceModel: ans.marketplaceModel,
      marketplaceChallenge: ans.marketplaceChallenge,
      revenueModel: ans.revenueModel,
      billingChallenge: ans.billingChallenge,
      locationCount: ans.locationCount,
      salesMix: ans.salesMix,
      declineHistory: ans.declineHistory,
    };
  };

  const handleNext = () => {
    if (currentStep <= questionCount) {
      const questions = getQuestions(answers);
      const question = questions[currentStep - 1];
      if (question?.multiSelect) {
        const isLastQuestion = currentStep === questionCount;
        if (isLastQuestion) {
          trackEvent("assessment_questions_complete", { segment: answers.segment });
          router.push("/recommendation?fromQuiz=true");
          const engineAnswers = prepareEngineAnswers(answers);
          sessionStorage.setItem("quizAnswers", JSON.stringify(engineAnswers));
          sessionStorage.setItem("quizAnswersRaw", JSON.stringify(answers));
          sessionStorage.setItem("quizMarket", market);
        } else {
          setCurrentStep((prev) => prev + 1);
        }
      }
    }
  };

  // The website step is optional: "I don't have a website yet" moves on
  // without one. Only something that is clearly not a web address is stopped.
  const handleWebsiteSubmit = (skip: boolean) => {
    const value = skip ? "" : websiteInput.trim();
    if (value && !isPlausibleWebsite(value)) {
      setWebsiteError("That doesn't look like a web address. Try something like yourbusiness.com.");
      return;
    }
    setWebsiteError("");
    trackStart();
    const businessWebsite = value ? normalizeWebsite(value) : "";
    setAnswers((prev) => ({ ...prev, businessWebsite }));
    trackEvent("assessment_website", { provided: !!businessWebsite });
    setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    if (currentStep === 1) {
      // On first question, navigate to homepage (never exit to external referrer)
      router.replace("/");
    } else if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const canProceed = () => {
    if (currentStep > questionCount) return true;

    const questions = getQuestions(answers);
    const question = questions[currentStep - 1];
    const answer = answers[question.id as keyof QuizAnswers];

    if (question.multiSelect) {
      return (answer as string[]).length > 0;
    }
    if (question.type === "dropdown") {
      return !!answer;
    }
    if (question.type === "website") {
      return true;
    }
    return !!answer;
  };

  // Handle insight transition continue
  const handleInsightContinue = useCallback(() => {
    setShowInsightTransition(false);
    if (pendingAdvance) {
      pendingAdvance();
      setPendingAdvance(null);
    }
    setPendingInsightText(null);
  }, [pendingAdvance]);

  // The question list is derived from the answers, so the step index can fall
  // out of range if an earlier answer shortens it. Recover in place rather than
  // navigating: this is already the /assessment route, so a router replace
  // would not remount the component, the step would still be out of range, and
  // the guard below would fire again on the next render. (The previous version
  // navigated to /quiz, which is not a route at all; it survived only because
  // a Cloudflare _redirects rule turned it into a full page load.)
  useEffect(() => {
    const available = getQuestions(answers).length;
    if (available > 0 && currentStep > available) {
      setCurrentStep(available);
    }
  }, [answers, currentStep]);

  // Question Screens
  const questions = getQuestions(answers);
  const question = questions[currentStep - 1];

  // One GA event per question shown, since the questions share the
  // /assessment URL. question_id is the stable key for drop-off: the list
  // branches by segment, so the same question_number can be different
  // questions for different visitors.
  const questionId = question?.id;
  useEffect(() => {
    if (!questionId) return;
    trackEvent("assessment_question_view", {
      question_id: questionId,
      question_number: currentStep,
      question_total: questions.length,
      segment: answers.segment || undefined,
    });
    // Only a change of question should send a new view, not every answer
    // edit on the same one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionId, currentStep]);

  if (!question) {
    // The effect above clamps the step back into range; render nothing for the
    // single frame before it does.
    return null;
  }

  const currentAnswer = answers[question.id as keyof QuizAnswers];

  // Show insight transition screen if active
  if (showInsightTransition && pendingInsightText) {
    return (
      <InsightTransition
        text={pendingInsightText}
        onContinue={handleInsightContinue}
        autoAdvanceDelay={4000}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <QuizHeader progress={progress} showBack onBack={handleBack} />
      <div className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-2xl w-full animate-fade-up" key={currentStep}>
            {currentStep === 1 && (
              <div className="text-center mb-10">
                <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-3 leading-[1.35]">
                  Find out which payment providers will actually accept your business.
                </h1>
                <p className="text-muted-foreground max-w-md mx-auto text-base">
                  Answer a few quick questions and get matched with providers suited to your business model, processing volume and requirements.
                </p>
              </div>
            )}
            <div className="text-center mb-8">
              {/* The optional website step is not counted, so the count still
                  matches the "5 questions" promised on the homepage. */}
              <p className="text-sm text-muted-foreground mb-2">
                {question.type === "website"
                  ? "Before we start"
                  : `Question ${currentStep - 1} of ${questionCount - 1}`}
              </p>
              <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                {question.question}
              </h2>
              {question.subtext && (
                <p className="text-muted-foreground mt-2">{question.subtext}</p>
              )}
            </div>

            {/* Website question type (optional) */}
            {question.type === "website" && (
              <form
                className="max-w-md mx-auto"
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  handleWebsiteSubmit(false);
                }}
              >
                <label htmlFor="businessWebsite" className="sr-only">Business website</label>
                <div className="relative">
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" aria-hidden="true" />
                  <Input
                    id="businessWebsite"
                    type="text"
                    inputMode="url"
                    autoComplete="url"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="yourbusiness.com"
                    value={websiteInput}
                    onChange={(e) => {
                      setWebsiteInput(e.target.value);
                      if (websiteError) setWebsiteError("");
                    }}
                    aria-invalid={!!websiteError}
                    aria-describedby={websiteError ? "businessWebsite-error" : undefined}
                    className={cn(
                      "h-14 text-base pl-12 pr-4 rounded-xl border-2 border-border bg-card focus:border-primary",
                      websiteError && "border-destructive focus:border-destructive"
                    )}
                  />
                </div>
                {websiteError && (
                  <p id="businessWebsite-error" className="mt-2 text-sm text-destructive">{websiteError}</p>
                )}
                <div className="mt-6 flex flex-col items-center gap-3">
                  <Button type="submit" variant="hero" size="lg" disabled={!websiteInput.trim()}>
                    Continue
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                  <button
                    type="button"
                    onClick={() => handleWebsiteSubmit(true)}
                    className="text-sm text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
                  >
                    I don't have a website yet
                  </button>
                </div>
              </form>
            )}

            {/* Dropdown question type */}
            {question.type === "dropdown" && question.dropdownOptions && (
              <div className="max-w-md mx-auto">
                <div className="relative">
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className={cn(
                      "w-full p-4 rounded-xl border-2 text-left transition-all duration-200",
                      HOVER_OPTION,
                      "flex items-center justify-between",
                      currentAnswer
                        ? "border-primary bg-primary/10"
                        : "border-border bg-card"
                    )}
                  >
                    <span className={cn(
                      "font-medium",
                      currentAnswer ? "text-foreground" : "text-muted-foreground"
                    )}>
                      {currentAnswer
                        ? question.dropdownOptions.find((o) => o.value === currentAnswer)?.label
                        : "Select an industry..."}
                    </span>
                    <ChevronDown className={cn(
                      "w-5 h-5 transition-transform",
                      dropdownOpen && "rotate-180"
                    )} />
                  </button>

                  {dropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-card border border-border rounded-xl shadow-lg max-h-64 overflow-y-auto">
                      {question.dropdownOptions.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => handleDropdownSelect(question.id, option.value)}
                          className={cn(
                            "w-full p-3 text-left transition-colors [@media(hover:hover)]:hover:bg-primary/5",
                            "first:rounded-t-xl last:rounded-b-xl",
                            currentAnswer === option.value && "bg-primary/10"
                          )}
                        >
                          <span className="font-medium text-foreground">{option.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Regular options */}
            {!question.type && question.options && (
              <div className="grid gap-3 sm:grid-cols-2">
                {question.options.map((option) => {
                  const isSelected = question.multiSelect
                    ? (currentAnswer as string[]).includes(option)
                    : currentAnswer === option;

                  return (
                    <button
                      key={option}
                      onClick={() =>
                        handleOptionSelect(
                          question.id,
                          option,
                          question.multiSelect,
                          question.maxSelect
                        )
                      }
                      className={cn(
                        "p-4 rounded-xl border-2 text-left transition-all duration-200",
                        HOVER_OPTION,
                        isSelected
                          ? "border-primary bg-primary/10 shadow-sm"
                          : "border-border bg-card"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "w-5 h-5 shrink-0 rounded-full border-2 flex items-center justify-center transition-colors",
                            isSelected
                              ? "border-primary bg-primary"
                              : "border-muted-foreground/30"
                          )}
                        >
                          {isSelected && <Check className="w-3 h-3 text-primary-foreground" />}
                        </div>
                        <span className="font-medium text-foreground">{option}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {question.multiSelect && (
              <div className="mt-8 text-center">
                <Button
                  variant="hero"
                  size="lg"
                  onClick={handleNext}
                  disabled={!canProceed()}
                >
                  Continue
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </div>
            )}
          </div>
      </div>
    </div>
  );
};

// Header component with progress
const QuizHeader = ({
  progress,
  showBack,
  onBack,
}: {
  progress: number;
  showBack?: boolean;
  onBack?: () => void;
}) => (
  <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
    <div className="max-w-4xl mx-auto px-4">
      <div className="flex items-center justify-between h-16">
        {showBack ? (
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        ) : (
          <Link href="/" className="flex items-center gap-2" aria-label="ChosePayments home">
            <img src={LOGO.mark.src} alt="" width={LOGO.mark.width} height={LOGO.mark.height} className={`h-7 w-auto${IS_SEASONAL_LOGO ? " rounded-md" : ""}`} />
            <span className="cp-logotype">Chose<em>Payments</em></span>
          </Link>
        )}

        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          Exit
        </Link>
      </div>
    </div>

    <div className="h-1 bg-muted">
      <div
        className="h-full bg-primary transition-all duration-500 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  </header>
);

export default Quiz;
