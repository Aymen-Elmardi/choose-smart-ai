'use client'

import { useEffect } from "react";

const USER_INPUT = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

/**
 * Keeps `/#section` links landing on their section while the homepage loads.
 *
 * The sections are lazy-loaded, so the target can appear after the router or
 * the browser has already looked for it: on a client-side navigation from
 * another page it does not exist yet, and on a full load React may swap the
 * server-rendered sections out and back in while their chunks arrive. Each
 * time a new target element appears this scrolls to it, until the visitor
 * scrolls, taps or types.
 */
export function useHashScroll() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;

    let target = document.getElementById(id);
    const mo = new MutationObserver(() => {
      const next = document.getElementById(id);
      if (!next || next === target) return;
      target = next;
      next.scrollIntoView();
    });
    const stop = () => {
      mo.disconnect();
      USER_INPUT.forEach((type) => window.removeEventListener(type, stop));
    };

    mo.observe(document.body, { childList: true, subtree: true });
    USER_INPUT.forEach((type) => window.addEventListener(type, stop, { passive: true }));
    return stop;
  }, []);
}
