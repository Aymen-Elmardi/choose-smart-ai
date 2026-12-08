'use client'

import { useEffect, useRef, useState } from "react";
import Link from 'next/link';
import { useRouter } from "next/navigation";
import StatementUploadCard from "@/components/statement/StatementUploadCard";
import { saveStatementResult } from "@/lib/statement/analyzeStatement";

const PROCESSORS = [
  "Stripe", "Square", "PayPal", "Authorize.Net", "Clover", "Adyen", "Payline", "QuantumPay",
];

type Stat = { value: number; prefix?: string; suffix?: string; label: string };

const STATS: Stat[] = [
  { value: 60, suffix: " sec", label: "to your result" },
  { value: 0, prefix: "$", label: "no call needed" },
  { value: 50, suffix: "+", label: "US processors compared" },
];

const CpHero = () => {
  const statsRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  // Count each stat up once, when the row first scrolls into view.
  useEffect(() => {
    const row = statsRef.current;
    if (!row) return;
    const nums = Array.from(row.querySelectorAll<HTMLElement>("[data-count]"));
    if (!nums.length) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const settle = (el: HTMLElement) => {
      el.textContent = `${el.dataset.prefix ?? ""}${el.dataset.count}${el.dataset.suffix ?? ""}`;
    };

    if (reduced || typeof IntersectionObserver === "undefined") {
      nums.forEach(settle);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          io.unobserve(el);

          const target = Number(el.dataset.count ?? 0);
          const prefix = el.dataset.prefix ?? "";
          const suffix = el.dataset.suffix ?? "";
          const step = Math.max(1, Math.round(target / 40));
          let cur = 0;
          const tick = () => {
            cur += step;
            if (cur >= target) {
              settle(el);
              return;
            }
            el.textContent = `${prefix}${cur}${suffix}`;
            requestAnimationFrame(tick);
          };
          tick();
        });
      },
      { threshold: 0.5 }
    );

    nums.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);

  return (
    <section className="cp-hero">
      <div className="cp-hero-grid" aria-hidden="true" />
      <div className="cp-wrap cp-hero-split">
        <div className="cp-hero-inner">
          <div className="cp-eyebrow">
            <span className="cp-dot" aria-hidden="true" /> Free statement check for US businesses
          </div>

          <h1 className="cp-hero-h1">
            See how much you're <em>overpaying</em> on card fees
          </h1>

          <p className="cp-hero-sub">
            Upload your last processor statement. In about a minute you'll see your real all-in rate, how it
            compares, and what you could save each year. Then we can get you offers that beat it.
          </p>

          <div className="cp-hero-stats" ref={statsRef}>
            {STATS.map((s) => (
              <div key={s.label}>
                <div
                  className="cp-stat-num"
                  data-count={s.value}
                  data-prefix={s.prefix ?? ""}
                  data-suffix={s.suffix ?? ""}
                >
                  {/* Server-rendered final value, so the number is correct with JS off. */}
                  {`${s.prefix ?? ""}${s.value}${s.suffix ?? ""}`}
                </div>
                <div className="cp-stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="cp-hero-upload" id="check-statement">
          <StatementUploadCard
            market="us"
            placement="hero"
            size="compact"
            onResult={(analysis, email) => {
              if (busy) return;
              setBusy(true);
              saveStatementResult({ analysis, email, market: "us" });
              router.push("/statement-review");
            }}
          />
          <p className="cp-hero-alt">
            No statement to hand?{" "}
            <Link href="/assessment" data-placement="hero">
              Answer 5 questions instead <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </div>

      <div className="cp-logo-strip">
        <p className="cp-stat-label text-center mb-5">We compare processors including</p>
        <div className="cp-marquee">
          <div className="cp-marquee-track" aria-hidden="true">
            {[...PROCESSORS, ...PROCESSORS].map((name, i) => (
              <span key={`${name}-${i}`}>{name}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CpHero;
