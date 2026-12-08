'use client'

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";

const DISMISS_KEY = "cp_statement_bar_dismissed";

/**
 * A bar along the bottom of an article, shown once the reader has scrolled
 * past the first screen. Closing it hides it for the rest of the visit.
 */
const StatementStickyBar = () => {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem(DISMISS_KEY) === "1");
    } catch {
      setDismissed(false);
    }
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (dismissed) return null;

  const close = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // the bar still closes for this page
    }
  };

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 transition-transform duration-300 ${show ? "translate-y-0" : "translate-y-full"}`}
      aria-hidden={!show}
    >
      <div className="bg-[#14171A] text-white">
        <div className="section-container flex items-center gap-3 py-3">
          <p className="flex-1 text-sm">
            <span className="font-semibold">Is your rate good?</span>{" "}
            <span className="hidden sm:inline text-white/70">Find out in about a minute from your own statement.</span>
          </p>
          <Link
            href="/statement-review"
            data-placement="sticky"
            tabIndex={show ? 0 : -1}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold h-9 px-4 shrink-0 [@media(hover:hover)]:hover:bg-primary/90"
          >
            Check free <ArrowRight className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={close}
            tabIndex={show ? 0 : -1}
            aria-label="Close"
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-white/70 hover:text-white hover:bg-white/10 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default StatementStickyBar;
