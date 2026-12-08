import { supabase } from "@/integrations/supabase/client";
import { trackEvent, trackFormError } from "@/lib/analytics";

// Shapes returned by the analyze-statement edge function. The money fields are
// called *GBP for historical reasons; for US statements they hold dollars.
export interface StatementComparison {
  market?: "uk" | "us";
  goodRate: number;
  typicalRate: number;
  savingsBaseline?: number;
  monthlyOverpayGBP: number | null;
  annualOverpayGBP: number | null;
  verdict: "well-priced" | "mid-market" | "likely-overpaying";
}
export interface StatementAnalysis {
  provider: string | null;
  period: string | null;
  totalCardVolumeGBP: number | null;
  totalFeesGBP: number | null;
  effectiveRatePct: number | null;
  pricingModel: string;
  confidence: "high" | "medium" | "low";
  comparison: StatementComparison | null;
}

export type StatementMarket = "uk" | "us";

/** A result kept for the report page, so the homepage card can hand over to it. */
export interface StoredStatementResult {
  analysis: StatementAnalysis;
  email: string;
  market: StatementMarket;
}

const STORAGE_KEY = "cp_statement_result";

export const saveStatementResult = (result: StoredStatementResult) => {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(result));
  } catch {
    // Private mode or a full store: the page that called us still has the result.
  }
};

export const loadStatementResult = (): StoredStatementResult | null => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredStatementResult) : null;
  } catch {
    return null;
  }
};

export const clearStatementResult = () => {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // nothing to clear
  }
};

/**
 * US unless the page asks for the UK. The site serves US businesses, so the
 * old "?us=1" switch is no longer needed; "?market=uk" keeps the UK benchmarks
 * reachable.
 */
export const marketFromLocation = (): StatementMarket => {
  if (typeof window === "undefined") return "us";
  const p = new URLSearchParams(window.location.search);
  return p.get("market") === "uk" ? "uk" : "us";
};

const fileToBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve((r.result as string).split(",")[1] || "");
    r.onerror = reject;
    r.readAsDataURL(file);
  });
const fileToText = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve((r.result as string) || "");
    r.onerror = reject;
    r.readAsText(file);
  });

export const isPdfFile = (file: File) =>
  file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

/** Returns an error message for the form, or null when the input is fine. */
export const validateStatementInput = (email: string, file: File | null): string | null => {
  if (!file) return "Attach your statement (PDF or CSV).";
  if (file.size > 10 * 1024 * 1024) return "That file is too large (10 MB at most).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "Enter a valid email.";
  return null;
};

/**
 * Sends the statement to analyze-statement and returns the analysis.
 * Tracks statement_upload and statement_analysis_complete; `placement` says
 * where the form sat (hero, page). No email or file name goes to GA.
 */
export const analyzeStatement = async ({
  file,
  email,
  market,
  placement,
}: {
  file: File;
  email: string;
  market: StatementMarket;
  placement: string;
}): Promise<StatementAnalysis> => {
  const fileType = isPdfFile(file) ? "pdf" : "csv";
  trackEvent("statement_upload", { file_type: fileType, market, placement });

  let reported = false;
  try {
    const body: Record<string, unknown> = { email: email.trim(), fileType, fileName: file.name, market };
    if (fileType === "pdf") body.fileBase64 = await fileToBase64(file);
    else body.csvText = await fileToText(file);

    const { data, error } = await supabase.functions.invoke("analyze-statement", { body });
    if (error || !data?.success) {
      trackFormError("statement_review", error);
      reported = true;
      throw new Error(data?.error || "Something went wrong. Try again in a minute.");
    }
    const analysis = data.analysis as StatementAnalysis;
    trackEvent("statement_analysis_complete", {
      file_type: fileType,
      market,
      placement,
      verdict: analysis?.comparison?.verdict ?? "none",
    });
    return analysis;
  } catch (e) {
    if (!reported) trackFormError("statement_review", e);
    throw e instanceof Error ? e : new Error("Something went wrong. Try again in a minute.");
  }
};
