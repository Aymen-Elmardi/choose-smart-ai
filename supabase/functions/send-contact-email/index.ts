import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import {
  corsHeaders as sharedCorsHeaders,
  jsonResponse as sharedJsonResponse,
  successResponse as sharedSuccessResponse,
  errorResponse as sharedErrorResponse,
} from "../_shared/cors.ts";
import { adminClient, checkRateLimit, getClientIp } from "../_shared/rateLimit.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { LEAD_INBOX } from "../_shared/leadInbox.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

// ============================================================================
// SHARED UTILITIES (inlined for edge function bundling)
// ============================================================================




const escapeHtml = (str: string): string => {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
};

const sanitizeString = (value: unknown, maxLength: number = 500): string => {
  if (value === null || value === undefined || value === "") return "";
  return String(value).trim().slice(0, maxLength).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");
};

const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254 && email.length >= 5;
};

// ============================================================================
// HANDLER
// ============================================================================

interface ContactEmailRequest {
  name: string;
  email: string;
  businessName: string;
  message: string;
  honeypot?: string;
  /** First-touch URL of the session and the last page viewed before /contact.
   *  Sent by the contact form; absent for the footer newsletter signup. */
  landingPage?: string;
  previousPage?: string;
  /** Readable traffic source and the external page that linked to the site. */
  source?: string;
  referrer?: string;
  /** "newsletter" swaps the auto-reply for signup wording. Defaults to the
   *  contact-form copy so existing callers are unaffected. */
  type?: "contact" | "newsletter";
}

const handler = async (req: Request): Promise<Response> => {
  const corsHeaders = sharedCorsHeaders(req);
  const jsonResponse = (data: unknown, status = 200) => sharedJsonResponse(req, data, status);
  const successResponse = (data: Record<string, unknown> = {}) => sharedSuccessResponse(req, data);
  const errorResponse = (error: string, status = 400) => sharedErrorResponse(req, error, status);

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const clientIp = getClientIp(req);
    const limit = await checkRateLimit(adminClient(), { fn: "send-contact-email", perIp: 5, windowMinutes: 1 }, clientIp);
    if (!limit.allowed) {
      console.log(`Rate limit exceeded for IP: ${clientIp}`);
      return errorResponse("Too many requests. Please try again later.", 429);
    }

    const { name, email, businessName, message, honeypot, type, landingPage, previousPage, source, referrer }: ContactEmailRequest = await req.json();
    const isNewsletter = type === "newsletter";

    if (honeypot) {
      console.log("Honeypot triggered, rejecting submission");
      return successResponse();
    }

    const sanitizedName = sanitizeString(name, 100);
    const sanitizedEmail = sanitizeString(email, 255);
    const sanitizedBusinessName = sanitizeString(businessName, 200);
    const sanitizedMessage = sanitizeString(message, 2000);
    const sanitizedLandingPage = sanitizeString(landingPage, 500);
    const sanitizedPreviousPage = sanitizeString(previousPage, 500);
    const sanitizedSource = sanitizeString(source, 500);
    const sanitizedReferrer = sanitizeString(referrer, 500);

    if (!sanitizedName || !sanitizedEmail || !sanitizedMessage) {
      return errorResponse("Missing required fields", 400);
    }

    if (!isValidEmail(sanitizedEmail)) {
      return errorResponse("Invalid email format", 400);
    }

    // Save the submission before sending any email, so a delivery problem can
    // never lose the lead again. A failed insert is logged, not fatal: the
    // email below is then the only copy, as before.
    const admin = adminClient();
    let submissionId: string | null = null;
    const { data: saved, error: saveError } = await admin
      .from("contact_submissions")
      .insert({
        type: isNewsletter ? "newsletter" : "contact",
        name: sanitizedName,
        email: sanitizedEmail,
        business_name: sanitizedBusinessName || null,
        message: sanitizedMessage,
        landing_page: sanitizedLandingPage || null,
        previous_page: sanitizedPreviousPage || null,
        ip: clientIp,
      })
      .select("id")
      .single();
    if (saveError) {
      console.error("Failed to save contact submission:", saveError);
    } else {
      submissionId = saved?.id ?? null;
    }

    console.log("Sending contact form email from:", sanitizedEmail);

    // Sender must be on the verified chosepayments.com domain. The shared
    // sandbox address (onboarding@resend.dev) only delivers to the Resend
    // account owner's own address, so every other recipient was rejected —
    // silently, because the results below were previously not inspected.
    const notification = await resend.emails.send({
      from: "ChosePayments <leads@chosepayments.com>",
      to: LEAD_INBOX,
      reply_to: sanitizedEmail,
      subject: isNewsletter
        ? `New newsletter subscriber: ${escapeHtml(sanitizedEmail)}`
        : `New contact form message from ${escapeHtml(sanitizedName)}`,
      html: isNewsletter
        ? `
        <h2>New Newsletter Subscriber</h2>
        <p><strong>Email:</strong> ${escapeHtml(sanitizedEmail)}</p>
        <p>${escapeHtml(sanitizedMessage)}</p>
      `
        : `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${escapeHtml(sanitizedName)}</p>
        <p><strong>Email:</strong> ${escapeHtml(sanitizedEmail)}</p>
        <p><strong>Business:</strong> ${escapeHtml(sanitizedBusinessName)}</p>
        <p><strong>Traffic source:</strong> ${escapeHtml(sanitizedSource || "Unknown")}</p>
        ${sanitizedReferrer ? `<p><strong>Referrer:</strong> ${escapeHtml(sanitizedReferrer)}</p>` : ""}
        <p><strong>Landing page:</strong> ${escapeHtml(sanitizedLandingPage || "Unknown")}</p>
        <p><strong>Previous page on the site:</strong> ${escapeHtml(sanitizedPreviousPage || "Unknown")}</p>
        <hr />
        <h3>Message:</h3>
        <p>${escapeHtml(sanitizedMessage).replace(/\n/g, "<br />")}</p>
      `,
    });

    const autoReply = await resend.emails.send({
      from: "ChosePayments <hello@chosepayments.com>",
      to: [sanitizedEmail],
      subject: isNewsletter ? "You're subscribed" : "We received your message",
      html: isNewsletter
        ? `
        <h2>You're on the list</h2>
        <p>Thanks for subscribing to the ChosePayments newsletter. We'll send occasional notes on payment processor pricing, risk and provider behaviour, written for operators. No sales pitches.</p>
        <p>Start here: <a href="https://chosepayments.com/insights">our latest insights</a>.</p>
        <br />
        <p>The ChosePayments Team</p>
      `
        : `
        <h2>Thank you for contacting ChosePayments, ${escapeHtml(sanitizedName)}!</h2>
        <p>We have received your message and will get back to you as soon as possible, usually within one working day.</p>
        <p>In the meantime, you might find our <a href="https://chosepayments.com/insights">payment insights</a> helpful.</p>
        <br />
        <p>Best regards,</p>
        <p>The ChosePayments Team</p>
      `,
    });

    // The Resend SDK resolves with { data, error } instead of throwing, so an
    // unchecked `await` reports success even when nothing was delivered. Treat a
    // failed notification as a failed request; a failed auto-reply is logged but
    // not fatal, since the submission itself already reached the inbox.
    if (submissionId) {
      const { error: updateError } = await admin
        .from("contact_submissions")
        .update({
          notification_email_status: notification.error ? "failed" : "sent",
          notification_email_id: notification.data?.id ?? null,
        })
        .eq("id", submissionId);
      if (updateError) console.error("Failed to record notification status:", updateError);
    }

    // Once the submission is saved, a failed notification no longer loses the
    // lead, so the visitor still gets the success message. Only fail the
    // request when there is no copy anywhere.
    if (notification.error) {
      console.error("Resend rejected the notification email:", notification.error);
      if (!submissionId) {
        return errorResponse("Could not deliver your message. Please email hello@chosepayments.com.", 502);
      }
    }
    if (autoReply.error) {
      console.error("Resend rejected the auto-reply email:", autoReply.error);
    }

    console.log("Emails sent:", { notification: notification.data?.id, autoReply: autoReply.data?.id });
    return successResponse();
  } catch (error: unknown) {
    console.error("Error in send-contact-email function:", error);
    return errorResponse("An error occurred. Please try again later.", 500);
  }
};

serve(handler);
