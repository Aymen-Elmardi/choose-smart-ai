// End of the risk assessment: the visitor gives an email (and, to ask for
// onboarding help, a name and more), and only then is the recommendation
// calculated. It is stored with the lead, emailed to the
// visitor and sent to hello@ — and never returned to the browser.
//
// After validation and rate limiting, the response is { success: true } as long
// as we have the lead somewhere: the assessment_leads row or the email to the
// lead inbox. Any other failed insert or send is only logged (and recorded on
// the lead row where there is one). With no copy at all the caller gets a 502,
// so the visitor can try again and GA does not count a lead.

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import {
  corsHeaders as sharedCorsHeaders,
  successResponse as sharedSuccessResponse,
  errorResponse as sharedErrorResponse,
} from "../_shared/cors.ts";
import { adminClient, checkRateLimit, getClientIp } from "../_shared/rateLimit.ts";
import { getRecommendations, validateQuizAnswers } from "../_shared/recommendationEngine.ts";
import type { RecommendationResult } from "../_shared/recommendationEngine.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { buildLeadEmail, buildResultsEmail } from "./emails.ts";
import type { AssessmentContext, LeadAttribution, LeadContact, LeadIntent, RawAnswers } from "./emails.ts";
import { toSegment } from "./results.ts";
import { LEAD_INBOX, LEAD_REPLY_TO } from "../_shared/leadInbox.ts";

// Created on first send rather than at load: the constructor throws when
// RESEND_API_KEY is unset, which would take the whole function down and lose
// the lead along with the email.
let resendClient: Resend | null = null;
const getResend = (): Resend => (resendClient ??= new Resend(Deno.env.get("RESEND_API_KEY")));

const RESULTS_FROM = "ChosePayments <hello@chosepayments.com>";
const LEAD_FROM = "ChosePayments <leads@chosepayments.com>";
const LEAD_TO = LEAD_INBOX;

// ============================================================================
// VALIDATION
// ============================================================================

const sanitizeString = (value: unknown, maxLength = 200): string => {
  if (value === null || value === undefined) return "";
  return String(value).trim().slice(0, maxLength).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");
};

const sanitizeArray = (value: unknown, maxItems = 10, maxItemLength = 200): string[] =>
  Array.isArray(value) ? value.slice(0, maxItems).map((v) => sanitizeString(v, maxItemLength)).filter(Boolean) : [];

// Same rules as the form on the results page.
const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254 && email.length >= 5;

const isValidName = (name: string): boolean => name.length >= 2 && !/^[0-9]+$/.test(name);

const readRawAnswers = (value: unknown): RawAnswers => {
  const r = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const s = (key: string) => sanitizeString(r[key]);
  return {
    salesChannel: s("salesChannel"),
    businessType: s("businessType"),
    industry: s("industry"),
    monthlyVolume: s("monthlyVolume"),
    avgTransaction: s("avgTransaction"),
    location: s("location"),
    priorities: sanitizeArray(r.priorities),
    deliveryTimeline: s("deliveryTimeline"),
    previousRestriction: s("previousRestriction"),
    platform: s("platform"),
    currentProcessor: s("currentProcessor"),
    painPoints: sanitizeArray(r.painPoints),
    terminalType: s("terminalType"),
    buyingIntent: s("buyingIntent"),
    contactTime: s("contactTime"),
    marketplaceModel: s("marketplaceModel"),
    marketplaceChallenge: s("marketplaceChallenge"),
    revenueModel: s("revenueModel"),
    billingChallenge: s("billingChallenge"),
    locationCount: s("locationCount"),
    salesMix: s("salesMix"),
    declineHistory: s("declineHistory"),
    volumeTier: s("volumeTier"),
    businessModel: s("businessModel"),
    challenges: sanitizeArray(r.challenges),
    businessWebsite: s("businessWebsite"),
  };
};

const readContact = (value: unknown): LeadContact => {
  const c = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  return {
    phone: sanitizeString(c.phone, 40),
    businessName: sanitizeString(c.businessName, 150),
    notes: sanitizeString(c.notes, 1000),
  };
};

const readAttribution = (value: unknown): LeadAttribution => {
  const a = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  return {
    source: sanitizeString(a.source, 500),
    landingPage: sanitizeString(a.landingPage, 500),
    referrer: sanitizeString(a.referrer, 500),
  };
};

// ============================================================================
// EMAIL
// ============================================================================

type SendStatus = "sent" | "failed";
// "skipped": an onboarding request from someone already emailed their results.
type ResultsStatus = SendStatus | "skipped";

/**
 * Sends through Resend and reports the outcome instead of throwing. The SDK
 * returns { data, error } rather than rejecting for API errors, so both paths
 * have to be checked or a rejected send would be logged as a success.
 */
const send = async (label: string, payload: Parameters<Resend["emails"]["send"]>[0]): Promise<SendStatus> => {
  try {
    const res = await getResend().emails.send(payload) as { data?: { id?: string } | null; error?: unknown };
    if (res?.error) {
      console.error(`[submit-assessment] ${label} email rejected by Resend:`, res.error);
      return "failed";
    }
    console.log(`[submit-assessment] ${label} email sent:`, res?.data?.id);
    return "sent";
  } catch (err) {
    console.error(`[submit-assessment] ${label} email failed:`, err);
    return "failed";
  }
};

// ============================================================================
// HANDLER
// ============================================================================

const handler = async (req: Request): Promise<Response> => {
  const corsHeaders = sharedCorsHeaders(req);
  const successResponse = () => sharedSuccessResponse(req);
  const errorResponse = (error: string, status = 400) => sharedErrorResponse(req, error, status);

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const ip = getClientIp(req);
  const admin = adminClient();

  const ipLimit = await checkRateLimit(admin, { fn: "submit-assessment", perIp: 3, windowMinutes: 1 }, ip);
  if (!ipLimit.allowed) {
    console.warn(`[submit-assessment] rate limit exceeded for IP: ${ip}`);
    return errorResponse(ipLimit.message || "Too many requests. Please try again later.", 429);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return errorResponse("Invalid JSON format", 400);
  }

  // Bots fill every field; people never see this one.
  if (body._honeypot) {
    console.warn(`[submit-assessment] honeypot triggered from IP: ${ip}`);
    return successResponse();
  }

  const intent: LeadIntent = body.intent === "onboarding" ? "onboarding" : "results";
  const fullName = sanitizeString(body.fullName, 100);
  const email = sanitizeString(body.email, 254).toLowerCase();
  // The breakdown form asks for an email only; a name is required to ask for
  // onboarding help, and checked whenever one is given.
  if ((intent === "onboarding" || fullName) && !isValidName(fullName)) return errorResponse("Please enter your name.", 400);
  if (!isValidEmail(email)) return errorResponse("Please enter a valid email address.", 400);
  // Someone who already has their results and then asks for onboarding help
  // should not get the same email twice.
  const sendResults = !(intent === "onboarding" && body.skipResultsEmail === true);

  const answers = validateQuizAnswers(body.answers);
  if (!answers) {
    console.warn("[submit-assessment] invalid quiz answers structure");
    return errorResponse("Invalid quiz data.", 400);
  }

  const emailLimit = await checkRateLimit(
    admin,
    { fn: "submit-assessment:email", perEmail: 3, emailWindowMinutes: 60 },
    ip,
    email,
  );
  if (!emailLimit.allowed) {
    console.warn(`[submit-assessment] email rate limit exceeded for: ${email}`);
    return errorResponse(emailLimit.message || "Too many requests. Please try again later.", 429);
  }

  try {
    const raw = readRawAnswers(body.raw);
    const contact = readContact(body.contact);
    const attribution = readAttribution(body.attribution);
    const market = sanitizeString(body.market, 10) === "US" ? "US" : "UK";
    const segment = toSegment(answers.segment);

    let recommendation: RecommendationResult | null = null;
    try {
      recommendation = getRecommendations(answers);
    } catch (err) {
      // Still capture the lead; it goes to manual review.
      console.error("[submit-assessment] recommendation engine failed:", err);
    }

    // Store first, so the lead survives even if both emails fail.
    let leadId: string | null = null;
    const { data: inserted, error: insertError } = await admin
      .from("assessment_leads")
      .insert({
        full_name: fullName,
        email,
        market,
        segment,
        recommended_provider: recommendation?.bestMatch.name ?? null,
        answers: { engine: answers, raw, intent, contact, attribution },
        recommendation,
        ip,
      })
      .select("id")
      .single();
    if (insertError) {
      console.error("[submit-assessment] failed to store lead:", insertError);
    } else {
      leadId = inserted?.id ?? null;
    }

    const ctx: AssessmentContext = {
      intent,
      contact,
      attribution,
      resultsEmailed: sendResults,
      fullName,
      firstName: fullName.split(/\s+/)[0] || "there",
      email,
      market,
      segment,
      raw,
      recommendation,
      leadId,
      submittedAt: new Date().toISOString(),
      ip,
    };

    const results = buildResultsEmail(ctx);
    const lead = buildLeadEmail(ctx);

    const [resultsStatus, leadStatus] = await Promise.all([
      sendResults
        ? send("results", {
            from: RESULTS_FROM,
            to: email,
            reply_to: LEAD_REPLY_TO,
            subject: results.subject,
            html: results.html,
            text: results.text,
          })
        : Promise.resolve<ResultsStatus>("skipped"),
      send("lead", {
        from: LEAD_FROM,
        to: LEAD_TO,
        reply_to: email,
        subject: lead.subject,
        html: lead.html,
      }),
    ]);

    if (leadId) {
      const { error: updateError } = await admin
        .from("assessment_leads")
        .update({ results_email_status: resultsStatus, lead_email_status: leadStatus })
        .eq("id", leadId);
      if (updateError) console.error("[submit-assessment] failed to record email status:", updateError);
    } else if (leadStatus === "failed") {
      return errorResponse("Could not save your details. Please try again.", 502);
    }

    return successResponse();
  } catch (err) {
    console.error("[submit-assessment] unexpected error:", err);
    return errorResponse("Something went wrong.", 500);
  }
};

serve(handler);
