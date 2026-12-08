'use client'

import { useEffect, useState } from "react";
import Link from "next/link";

// The cookie banner and the two analytics tools it controls:
// - GA4: app/layout.tsx sets Google Consent Mode defaults (denied for UK and
//   EU/EEA visitors, granted elsewhere) and applies a saved choice on load;
//   the banner sends the update when it is clicked.
// - Microsoft Clarity: loaded from here. UK and EU visitors (judged by the
//   browser's time zone, the only location signal a static page has) get it
//   only after Accept; everyone else unless they Reject.
const STORAGE_KEY = "cp_consent";
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;
export const OPEN_COOKIE_SETTINGS = "cp:open-cookie-settings";

type Choice = "accepted" | "rejected";

declare global {
  interface Window {
    clarity?: (...args: unknown[]) => void;
  }
}

const readChoice = (): Choice | null => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!saved || Date.now() - saved.at > MAX_AGE_MS) return null;
    return saved.value === "accepted" || saved.value === "rejected" ? saved.value : null;
  } catch {
    return null;
  }
};

const saveChoice = (value: Choice) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ value, at: Date.now() }));
  } catch {
    // Storage blocked: the choice holds for this page only.
  }
};

const CLARITY_ID = "uybbw4kt5g";

// Microsoft's snippet, run at most once per page.
const startClarity = () => {
  if (window.clarity) return;
  const queued: unknown[] = [];
  window.clarity = (...args: unknown[]) => {
    queued.push(args);
  };
  (window.clarity as unknown as { q: unknown[] }).q = queued;
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = `https://www.clarity.ms/tag/${CLARITY_ID}`;
  document.head.appendChild(tag);
};

// UK, EU/EEA and Swiss time zones. Europe/* also covers Russia, Turkey and
// the Balkans, which is the cautious side to err on.
const CONSENT_ZONES = new Set(["Atlantic/Reykjavik", "Atlantic/Canary", "Atlantic/Madeira", "Atlantic/Azores", "Atlantic/Faroe"]);
const needsConsentFirst = () => {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    return zone.startsWith("Europe/") || CONSENT_ZONES.has(zone);
  } catch {
    return true;
  }
};

const updateGaConsent = (value: Choice) => {
  window.gtag?.("consent", "update", { analytics_storage: value === "accepted" ? "granted" : "denied" });
};

const CookieConsent = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const choice = readChoice();
    if (choice === "accepted" || (!choice && !needsConsentFirst())) startClarity();
    if (!choice) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_COOKIE_SETTINGS, reopen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS, reopen);
  }, []);

  if (!open) return null;

  const choose = (value: Choice) => {
    saveChoice(value);
    setOpen(false);
    // If gtag hasn't loaded yet, app/layout.tsx reads the saved choice instead.
    updateGaConsent(value);
    if (value === "accepted") startClarity();
    // GA stops at once on Reject. Clarity, if already running, stops from the
    // next page load.
  };

  return (
    <div className="cp-consent" role="region" aria-label="Cookie consent">
      <p>
        We use cookies to understand how our site is used and to improve it. You can accept or reject optional cookies.{" "}
        <Link href="/privacy#cookies">Privacy Policy</Link>
      </p>
      <div className="cp-consent-actions">
        <button type="button" className="cp-btn cp-btn-ghost" onClick={() => choose("rejected")}>
          Reject
        </button>
        <button type="button" className="cp-btn cp-btn-primary" onClick={() => choose("accepted")}>
          Accept
        </button>
      </div>
    </div>
  );
};

export default CookieConsent;
