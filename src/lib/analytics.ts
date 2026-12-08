// GA4 event tracking.
//
// The site loads gtag.js directly (app/layout.tsx), not Google Tag Manager.
// gtag.js only acts on `gtag(...)` calls: a GTM-style
// `dataLayer.push({ event: "..." })` sits in the dataLayer and is never sent,
// which is why the earlier assessment events never reached GA.

type GtagParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Sends a GA4 event.
 *
 * The gtag-init script is loaded afterInteractive, so an event fired from a
 * mount effect can run before `window.gtag` exists. Those wait briefly for it
 * rather than being queued ahead of the `config` call, which would leave them
 * with no destination.
 */
export const trackEvent = (name: string, params: GtagParams = {}) => {
  if (typeof window === "undefined") return;

  let attempts = 0;
  const send = () => {
    if (typeof window.gtag === "function") {
      window.gtag("event", name, params);
    } else if (attempts++ < 50) {
      window.setTimeout(send, 200);
    }
  };
  send();
};

export type FormId = "assessment" | "contact" | "statement_review" | "footer_newsletter";

/**
 * Sends form_error when a form submit fails, so a broken edge function shows
 * up in GA as errors rather than as a quiet drop in completions.
 *
 * error_type `network` = the request never got an answer (offline, blocked,
 * timed out): Supabase reports that as FunctionsFetchError, or fetch throws a
 * TypeError. Anything else, including an error the function sent back, is
 * `server`.
 */
export const trackFormError = (formId: FormId, err: unknown) => {
  let network = false;
  try {
    const name = (err as { name?: unknown } | null)?.name;
    network = name === "FunctionsFetchError" || err instanceof TypeError;
  } catch {
    // An odd thrown value is still a failure; count it as a server error.
  }
  trackEvent("form_error", { form_id: formId, error_type: network ? "network" : "server" });
};
