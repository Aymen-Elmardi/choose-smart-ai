'use client'

import { useEffect, useRef, useState } from "react";

const PROCESSORS = [
  "Stripe", "Square", "PayPal", "Authorize.Net", "Clover", "Adyen", "Payline", "QuantumPay",
];

/** Time for one full group to pass. */
const CYCLE_MS = 22_000;

/**
 * The moving strip of processor names.
 *
 * The track is N identical groups, each carrying its own trailing gap, so
 * moving it by exactly one group width lands on an identical frame. The Web
 * Animations API is used rather than a CSS keyframe because the distance is
 * measured, and a re-measure must keep the current position.
 *
 * Only the first group is exposed to assistive technology.
 */
const CpProcessorStrip = () => {
  const marqueeRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLUListElement>(null);
  const animRef = useRef<Animation | null>(null);

  const [copies, setCopies] = useState(2);
  // The visitor's own Play/Pause choice; null until they make one.
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  const [reduced, setReduced] = useState(false);
  const [hovered, setHovered] = useState(false);

  const playing = choice ? choice === "play" : !reduced;
  const running = playing && !hovered;
  const runningRef = useRef(running);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReduced(mq.matches);
      // Turning reduced motion on stops the strip, even after an earlier Play.
      if (mq.matches) setChoice((c) => (c === "play" ? null : c));
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Measure on mount, on resize and when a web font changes the group's width
  // (ResizeObserver reports all three).
  useEffect(() => {
    const marquee = marqueeRef.current;
    const track = trackRef.current;
    const group = groupRef.current;
    if (!marquee || !track || !group || typeof track.animate !== "function") return;

    let width = 0;
    const measure = () => {
      // Wrapped (reduced motion, not playing): there is no single-row width.
      if (getComputedStyle(track).flexWrap === "wrap") return;
      const next = group.getBoundingClientRect().width;
      if (!next) return;
      setCopies(Math.ceil(marquee.clientWidth / next) + 1);
      if (Math.abs(next - width) < 0.01) return;

      const old = animRef.current;
      const progress = old ? (Number(old.currentTime ?? 0) % CYCLE_MS) / CYCLE_MS : 0;
      const offset = (progress * width) % next;
      width = next;

      const anim = track.animate(
        [{ transform: "translateX(0)" }, { transform: `translateX(${-next}px)` }],
        { duration: CYCLE_MS, iterations: Infinity, easing: "linear" }
      );
      anim.currentTime = (offset / next) * CYCLE_MS;
      if (!runningRef.current) anim.pause();
      old?.cancel();
      animRef.current = anim;
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(marquee);
    ro.observe(group);
    return () => {
      ro.disconnect();
      animRef.current?.cancel();
      animRef.current = null;
    };
  }, []);

  useEffect(() => {
    runningRef.current = running;
    if (running) animRef.current?.play();
    else animRef.current?.pause();
  }, [running]);

  return (
    <div className="cp-logo-strip">
      <p id="cp-processors-label" className="cp-stat-label text-center mb-5">We compare processors including</p>
      <div
        className="cp-marquee"
        data-play={choice === "play" ? "chosen" : undefined}
        ref={marqueeRef}
        // Mouse and pen only: a tap would otherwise leave the strip "hovered".
        onPointerEnter={(e) => {
          if (e.pointerType !== "touch" && window.matchMedia("(hover: hover)").matches) setHovered(true);
        }}
        onPointerLeave={() => setHovered(false)}
      >
        <div className="cp-marquee-track" ref={trackRef}>
          {Array.from({ length: copies }, (_, i) => (
            <ul
              key={i}
              ref={i === 0 ? groupRef : undefined}
              className="cp-marquee-group"
              role={i === 0 ? "list" : undefined}
              aria-labelledby={i === 0 ? "cp-processors-label" : undefined}
              aria-hidden={i === 0 ? undefined : true}
            >
              {PROCESSORS.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <div className="cp-marquee-control">
        <button
          type="button"
          className="cp-btn cp-btn-ghost"
          aria-describedby="cp-processors-label"
          onClick={() => setChoice(playing ? "pause" : "play")}
        >
          {playing ? "Pause" : "Play"}
        </button>
      </div>
    </div>
  );
};

export default CpProcessorStrip;
