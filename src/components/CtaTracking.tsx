'use client'

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/analytics";
import { recordPageView } from "@/lib/leadAttribution";

/**
 * Site-wide GA4 tracking for the calls to action: "Write to us" (/contact),
 * "Book a call" (the Google booking calendar), the assessment (/assessment)
 * and the statement check (/statement-review). Each click sends one
 * cta_click; cta_type says which.
 *
 * One delegated listener classifies a link by where it goes, so article CTAs
 * are counted without each one being wired up. `data-cta` overrides the type
 * and `data-placement` (inline, mid, end, header, footer) says where the CTA
 * sits; links without it fall back to header/footer from their surroundings,
 * or "body".
 *
 * Renders nothing.
 */

const isBookingUrl = (url: URL) =>
  url.hostname === "calendar.app.google" ||
  (url.hostname === "calendar.google.com" && url.pathname.startsWith("/calendar/appointments"));

type CtaType = "write" | "call" | "assessment" | "statement";

const ctaType = (link: HTMLAnchorElement): CtaType | null => {
  const declared = link.dataset.cta;
  if (declared === "write" || declared === "call" || declared === "assessment" || declared === "statement") return declared;

  let url: URL;
  try {
    url = new URL(link.href);
  } catch {
    return null;
  }
  if (isBookingUrl(url)) return "call";
  if (url.host !== window.location.host) return null;
  const path = url.pathname.replace(/\/$/, "");
  if (path === "/contact") return "write";
  if (path === "/assessment") return "assessment";
  if (path === "/statement-review") return "statement";
  return null;
};

const placementOf = (link: HTMLAnchorElement) => {
  if (link.dataset.placement) return link.dataset.placement;
  if (link.closest("header")) return "header";
  if (link.closest("footer")) return "footer";
  return "body";
};

const CtaTracking = () => {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname) recordPageView(pathname);
  }, [pathname]);

  useEffect(() => {
    // Capture phase, and no defaultPrevented check: BookingDialog cancels the
    // click on booking links to open its panel instead, and that is still a
    // click on the CTA. Middle clicks arrive as auxclick.
    const onClick = (e: MouseEvent) => {
      if (e.type === "auxclick" && e.button !== 1) return;
      const link = (e.target as Element | null)?.closest?.("a");
      // The "Calendar not loading?" link inside the booking panel is a retry
      // of a click already counted.
      if (!link || link.hasAttribute("data-booking-fallback")) return;

      const type = ctaType(link);
      if (!type) return;

      const params = {
        cta_type: type,
        placement: placementOf(link),
        page_path: window.location.pathname,
        page_title: document.title,
      };
      // One event per click. calendar_click used to be sent as well for
      // booking links; it is the same click as cta_click with cta_type "call"
      // (and as BookingDialog's booking_open), so it is no longer sent.
      trackEvent("cta_click", params);
    };

    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
    };
  }, []);

  return null;
};

export default CtaTracking;
