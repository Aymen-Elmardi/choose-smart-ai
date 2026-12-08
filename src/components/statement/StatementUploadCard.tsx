'use client'

import { useEffect, useState } from "react";
import { ArrowRight, Check, CheckCircle2, FileUp, Loader2, Lock } from "lucide-react";
import {
  analyzeStatement,
  StatementAnalysis,
  StatementMarket,
  validateStatementInput,
} from "@/lib/statement/analyzeStatement";

// Cycled through in the loader while the statement is analysed.
const PROVIDERS = [
  "Stripe", "Square", "PayPal", "Clover", "Authorize.Net", "Shopify Payments",
  "Helcim", "Stax", "Payline", "Adyen", "Worldpay", "Elavon", "Chase", "Braintree",
];

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

interface StatementUploadCardProps {
  market: StatementMarket;
  /** Where the card sits, for GA (hero, page). */
  placement: string;
  onResult: (analysis: StatementAnalysis, email: string) => void;
  /** "compact" is the homepage version: smaller drop zone, no field labels. */
  size?: "compact" | "full";
}

/**
 * The statement upload form: drop zone, email and submit, then a loader while
 * analyze-statement reads the file. Hands the result to `onResult`.
 */
const StatementUploadCard = ({ market, placement, onResult, size = "full" }: StatementUploadCardProps) => {
  const [email, setEmail] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [providerIdx, setProviderIdx] = useState(0);
  const compact = size === "compact";

  useEffect(() => {
    if (!submitting) return;
    setProviderIdx(0);
    const id = setInterval(() => setProviderIdx((i) => (i + 1) % PROVIDERS.length), 500);
    return () => clearInterval(id);
  }, [submitting]);

  const pickFile = (f: File | null | undefined) => {
    if (!f) return;
    setFile(f);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = validateStatementInput(email, file);
    if (problem) return setError(problem);
    setError(null);
    setSubmitting(true);
    try {
      const analysis = await analyzeStatement({ file: file as File, email, market, placement });
      onResult(analysis, email.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again in a minute.");
      setSubmitting(false);
    }
  };

  if (submitting) {
    return (
      <div className="bg-card border border-border rounded-2xl p-6 md:p-8 text-center" aria-live="polite">
        <Loader2 className="w-9 h-9 animate-spin text-primary mx-auto mb-5" />
        <p className="text-lg font-semibold text-foreground mb-1">Reading your statement</p>
        <p className="text-sm text-muted-foreground mb-6">This usually takes 20 to 60 seconds.</p>
        <div className="flex items-center justify-center gap-2 text-sm text-foreground font-medium">
          <Check className="w-4 h-4 text-primary shrink-0" />
          <span>
            Comparing with <span className="text-primary">{PROVIDERS[providerIdx]}</span>
          </span>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={`bg-card border border-border rounded-2xl text-left ${compact ? "p-5" : "p-6 md:p-8"} space-y-4`}
    >
      <div>
        {!compact && (
          <span className="block text-sm font-medium text-foreground mb-2">Your statement (PDF or CSV)</span>
        )}
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            pickFile(e.dataTransfer.files?.[0]);
          }}
          className={`flex flex-col items-center justify-center gap-1.5 border-2 border-dashed rounded-xl cursor-pointer transition-colors text-center ${
            compact ? "px-4 py-6" : "p-8"
          } ${
            file || dragging
              ? "border-primary/60 bg-primary/5"
              : "border-primary/25 bg-primary/[0.03] [@media(hover:hover)]:hover:border-primary/50"
          }`}
        >
          {file ? (
            <>
              <CheckCircle2 className="w-7 h-7 text-primary" />
              <span className="text-sm font-medium text-foreground break-all">{file.name}</span>
              <span className="text-xs text-muted-foreground">{formatSize(file.size)} · Click to replace</span>
            </>
          ) : (
            <>
              <FileUp className="w-7 h-7 text-primary" />
              <span className="text-sm font-semibold text-foreground">Drop your statement here</span>
              <span className="text-xs text-muted-foreground">or click to choose a PDF or CSV from any processor</span>
            </>
          )}
          <input
            type="file"
            accept=".pdf,.csv,application/pdf,text/csv"
            className="sr-only"
            onChange={(e) => pickFile(e.target.files?.[0])}
          />
        </label>
      </div>

      <div>
        <label htmlFor={`statement-email-${placement}`} className={compact ? "sr-only" : "block text-sm font-medium text-foreground mb-2"}>
          Your email
        </label>
        <input
          id={`statement-email-${placement}`}
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(null);
          }}
          className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-base md:text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {!compact && (
          <p className="text-xs text-muted-foreground mt-2">We'll send your result here too.</p>
        )}
      </div>

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-primary-foreground font-semibold h-12 px-5 transition-colors [@media(hover:hover)]:hover:bg-primary/90"
      >
        Show me my savings <ArrowRight className="w-4 h-4" />
      </button>

      <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <Lock className="w-3.5 h-3.5" /> Private. Never shared with a processor without your OK.
      </p>
    </form>
  );
};

export default StatementUploadCard;
