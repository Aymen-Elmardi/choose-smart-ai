// Where a lead came from: the page they started on, what sent them there, and
// which page they were reading before they opened /contact. Kept in
// sessionStorage so it survives client-side navigation and is gone when the
// tab closes.

import { STORAGE_KEYS } from "./sessionTracking";

const PREVIOUS_PAGE_KEY = "cp_previousPagePath";
const REFERRER_KEY = "cp_referrer";
// Same limit as the edge functions. Ad click ids can make URLs very long.
const MAX_LENGTH = 500;

const read = (key: string) => {
  try {
    return sessionStorage.getItem(key) || "";
  } catch {
    return "";
  }
};

const write = (key: string, value: string) => {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // Storage blocked (private mode, disabled cookies): attribution is lost,
    // the page still works.
  }
};

/** Call on every page view. The first one in a session is the landing page. */
export const recordPageView = (pathname: string) => {
  if (!read(STORAGE_KEYS.LANDING_PAGE)) {
    // Never the fragment: it carries private tokens (the /documents link) and
    // has no attribution value.
    write(STORAGE_KEYS.LANDING_PAGE, window.location.href.split("#")[0]);
    // Recorded with the landing page only, so both describe the same visit.
    // One of our own pages (a link opened in a new tab) is not a source.
    if (document.referrer && !isOwnPage(document.referrer)) {
      write(REFERRER_KEY, document.referrer.split("#")[0]);
    }
  }
  if (pathname !== "/contact") {
    write(PREVIOUS_PAGE_KEY, pathname);
  }
};

const parseUrl = (value: string): URL | null => {
  try {
    return new URL(value);
  } catch {
    return null;
  }
};

const isOwnPage = (value: string) => parseUrl(value)?.host === window.location.host;

/**
 * One readable line for the lead email: campaign tags first, then an ad click
 * id, then the site that linked here. "Direct or unknown" also covers sites
 * and apps that hide the referrer.
 */
export const describeSource = (landingPage: string, referrer: string): string => {
  const params = parseUrl(landingPage)?.searchParams;
  const utm = ["utm_source", "utm_medium", "utm_campaign"].map((key) => params?.get(key)).filter(Boolean);
  if (utm.length > 0) return utm.join(" / ");
  if (params?.get("gclid") || params?.get("gbraid") || params?.get("wbraid")) return "Google Ads";
  if (params?.get("msclkid")) return "Microsoft Ads";
  const host = parseUrl(referrer)?.hostname.replace(/^www\./, "");
  return host || "Direct or unknown";
};

export const getLeadAttribution = () => {
  const landingPage = read(STORAGE_KEYS.LANDING_PAGE);
  const referrer = read(REFERRER_KEY);
  return {
    /** Full first-touch URL, including any UTM or click-id query string. */
    landingPage: landingPage.slice(0, MAX_LENGTH),
    /** The external page that linked to the site; often only its domain. */
    referrer: referrer.slice(0, MAX_LENGTH),
    /** Readable summary of the two above. */
    source: describeSource(landingPage, referrer).slice(0, MAX_LENGTH),
    /** Path of the last page viewed before /contact. */
    previousPage: read(PREVIOUS_PAGE_KEY).slice(0, MAX_LENGTH),
  };
};
