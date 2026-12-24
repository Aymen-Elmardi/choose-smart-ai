'use client'

import Link from 'next/link';
import { AlertTriangle, Receipt, Puzzle } from "lucide-react";

const PATHS = [
  {
    Icon: AlertTriangle,
    title: "My payments are stuck",
    body: "Funds held, account closed, or application declined? Tell us what happened and we’ll help you work out your next step.",
    linkText: "Write to us",
    href: "/contact",
  },
  {
    Icon: Puzzle,
    title: "I’m setting up payments",
    body: "Launching a store, adding subscriptions, building a marketplace, or expanding into the US? We’ll help you find a processor that fits your setup.",
    linkText: "Find my processor",
    href: "/assessment",
  },
  {
    Icon: Receipt,
    title: "I think I’m overpaying",
    body: "Review your processing statement to see what you’re actually paying and where you might save.",
    linkText: "Check my statement for free",
    href: "/statement-review",
  },
];

const CpProblem = () => (
  <section id="problem" className="cp-section">
    <div className="cp-wrap">
      <div className="cp-section-head cp-reveal">
        <span className="cp-section-tag">The problem</span>
        <h2>Where are you right now?</h2>
        <p>Most businesses come to us at one of three moments.</p>
      </div>
      <div className="cp-problem-grid">
        {PATHS.map(({ Icon, title, body, linkText, href }) => (
          <div className="cp-p-card cp-reveal" key={title}>
            <div className="cp-p-icon" aria-hidden="true">
              <Icon className="w-[21px] h-[21px]" strokeWidth={2} />
            </div>
            <h3>{title}</h3>
            <p>{body}</p>
            <Link href={href} className="cp-i-more">
              {linkText} <span className="cp-arrow" aria-hidden="true">→</span>
            </Link>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default CpProblem;
