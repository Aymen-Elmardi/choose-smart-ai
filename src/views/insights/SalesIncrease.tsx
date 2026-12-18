'use client'
import { ReactNode } from 'react';
import Link from 'next/link';
import InsightsArticleLayout from "@/components/InsightsArticleLayout";
import FAQSchema from "@/components/FAQSchema";

// US guide: why a sales increase triggers a payment processor document
// request, and how to clear the review. Copy and schema follow the owner brief
// (sales-increase.md). Replaces the short Lovable-era page at the same URL.

const BASE_URL = "https://chosepayments.com";
const SLUG = "sales-increase";
const PATH = `/insights/${SLUG}`;
const HEADLINE = "Why a sales increase triggers a document request from your payment processor";
const DESCRIPTION =
  "Why does a sales increase trigger a payment processor document request? Learn the real triggers, what to submit, and how to avoid a payout hold.";
// Date set in the brief. Update here and in the byline if needed.
const PUBLISHED = "2026-12-17";
const IMG = "/insights/sales-increase";

const faqs = [
  {
    question: "Why does my payment processor want more documents after my sales went up?",
    answer:
      "Processors monitor your account against the transaction volume, average ticket size, and business profile you declared at signup. A sharp increase in sales moves your account away from that original profile, and the processor needs updated documentation to keep underwriting your account accurately, not because it suspects wrongdoing.",
  },
  {
    question: "What specific things trigger an account review?",
    answer:
      "The most commonly named triggers are a sharp volume increase relative to what was declared at signup, a dispute rate above roughly 0.75%, a sudden refund spike (100% or more week over week or month over month), long delivery windows between payment and delivery, extended billing periods such as annual billing, and broader industry or economic risk factors.",
  },
  {
    question: "Will my payment processor freeze my account because my sales increased?",
    answer:
      "Rarely on volume growth alone. The more common outcome is that a portion of each transaction is held in reserve for a period rather than the account being closed. Full account closure is far more associated with undisclosed business model changes or sustained high dispute rates than with growth by itself.",
  },
  {
    question: "How long does a sales-increase document review take?",
    answer:
      "Processors don't always publish a fixed timeline, but submitting a complete, accurate response in a single package is consistently the fastest path through. Partial responses or missing documentation are the most common cause of a review dragging on.",
  },
  {
    question: "How can I avoid triggering reviews as my business keeps growing?",
    answer:
      "Tell your processor about material changes before they show up in your transaction data, keep your dispute rate below industry benchmarks, keep your documentation current on a rolling basis, and choose a processor whose risk appetite is built for growing businesses rather than one suited only to flat, low-volume accounts.",
  },
];

// Article schema as supplied in the brief (layout schema off). Image and logo
// point at the files this site actually serves.
const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: HEADLINE,
  description: DESCRIPTION,
  author: {
    "@type": "Person",
    name: "Aymen Elmardi",
    jobTitle: "Payments Expert",
    url: `${BASE_URL}/about`,
  },
  publisher: {
    "@type": "Organization",
    name: "ChosePayments",
    logo: { "@type": "ImageObject", url: `${BASE_URL}/logo-mark.png` },
  },
  mainEntityOfPage: { "@type": "WebPage", "@id": `${BASE_URL}${PATH}` },
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  image: [
    `${BASE_URL}${IMG}-hero.webp`,
    `${BASE_URL}${IMG}-threshold.webp`,
    `${BASE_URL}${IMG}-timeline.webp`,
    `${BASE_URL}${IMG}-checklist.webp`,
  ],
  articleSection: "Compliance",
  keywords:
    "payment processor asking for more documents, why is my payment processor asking for more information, stripe additional information required, merchant account review after sales increase, periodic account review",
};

const triggerRows: ReactNode[][] = [
  ["Sharp volume increase", "Transaction volume rises well beyond what was declared at signup", "Can indicate undisclosed business changes, or in rarer cases, fraud"],
  ["Elevated dispute rate", "Dispute rate above roughly 0.75% of transactions", "Stripe treats this threshold as a marker of high dispute risk"],
  ["Sudden refund spike", "Refunds up 100% or more week over week or month over month", "A sharp break from normal pattern, regardless of direction"],
  ["Long delivery windows", "Extended time between payment and delivery of goods or services", "Longer windows mean more time for something to go wrong before the customer receives what they paid for"],
  ["Long billing periods", "Annual billing, retainers, or other extended payment cycles", "Concentrates risk into fewer, larger transactions"],
  ["Industry or economic headwinds", "Broader stress in your specific industry or the economy", "Processors watch sector-level risk, not just individual account behavior"],
];

const link = "text-primary hover:underline";
const h2 = "text-2xl font-semibold text-foreground mt-10 mb-4";
const h3 = "text-lg font-semibold text-foreground mt-6 mb-2";
const th = "text-left p-3 font-semibold text-foreground";
const td = "p-3 align-top";
const strong = "text-foreground";

const Table = ({ head, rows }: { head: string[]; rows: ReactNode[][] }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-sm border border-border rounded-lg">
      <thead>
        <tr className="bg-muted">
          {head.map((h) => <th key={h} className={th}>{h}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, r) => (
          <tr key={r} className="border-t border-border">
            {row.map((cell, i) => (
              <td key={i} className={i === 0 ? `${td} font-semibold text-foreground` : td}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// WebP on the page, PNG as fallback. All four images are 1600 x 900, so the
// layout doesn't shift while they load.
const Figure = ({ name, alt }: { name: string; alt: string }) => (
  <picture>
    <source srcSet={`${IMG}-${name}.webp`} type="image/webp" />
    <img
      src={`${IMG}-${name}.png`}
      alt={alt}
      width={1600}
      height={900}
      loading="lazy"
      decoding="async"
      className="w-full h-auto rounded-lg border border-border my-8"
    />
  </picture>
);

const SalesIncrease = () => {
  return (
    <InsightsArticleLayout
      title="Sales Growth Triggers Document Requests"
      description={DESCRIPTION}
      category={{ name: "Compliance", slug: "compliance" }}
      currentSlug={SLUG}
      publishedTime={PUBLISHED}
      modifiedTime={PUBLISHED}
      showArticleSchema={false}
      showInlineCTA={false}
      breadcrumbSchemaItems={[
        { name: "Home", url: "/" },
        { name: "Insights", url: "/insights" },
        { name: "Sales Growth Triggers Document Requests", url: PATH },
      ]}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema).replace(/</g, "\\u003c") }} />
      <FAQSchema faqs={faqs} />

      <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6">{HEADLINE}</h1>
      <div className="mb-8 text-sm text-muted-foreground italic">
        <div>Author: Aymen Elmardi - Payments Expert</div>
        <div>Published date: 17/12/2026</div>
      </div>

      {/* WebP on the page, PNG as fallback. The cover is the largest element
          on load (LCP), so it is fetched first and not lazy-loaded. */}
      <picture>
        <source srcSet={`${IMG}-hero.webp`} type="image/webp" />
        <img
          src={`${IMG}-hero.png`}
          alt="Three badge cards showing the three main triggers for an account review: volume change, dispute rate, and delivery or billing window"
          width={1600}
          height={900}
          fetchPriority="high"
          className="w-full h-auto rounded-lg border border-border mb-8"
        />
      </picture>

      <div className="text-muted-foreground space-y-6">
        <p>
          Business is growing, revenue is up, and then your payment processor emails asking for bank statements, financial records, or proof of how you&apos;re fulfilling orders. It feels backwards: the better things go, the more scrutiny you get. It isn&apos;t a penalty for success. It&apos;s a standard risk control that almost every US payment processor runs, and understanding exactly what triggers it is the fastest way to clear it without losing access to your funds.
        </p>

        <h2 className={h2}>It&apos;s a periodic review, not a red flag</h2>
        <p>
          Every processor monitors merchant accounts on an ongoing basis against the risk profile you provided when you signed up: expected transaction volume, average ticket size, product type, and delivery timelines. A sharp move away from any of those numbers doesn&apos;t mean the processor thinks you&apos;re doing something wrong. It means your account no longer matches the profile it was underwritten against, and the processor needs updated information to keep underwriting it correctly. The US Office of the Comptroller of the Currency&apos;s own guidance to banks on merchant processing describes exactly this practice: banks are expected to verify a merchant&apos;s actual volume and average ticket against what was projected at signup, and to continue monitoring it on an ongoing basis after that, flagging variances through routine exception reporting.
        </p>

        <h2 className={h2}>The specific triggers processors monitor</h2>
        <p>
          Not every increase in sales causes a review. Processors are watching for specific patterns that correlate with elevated risk, whether or not the business itself is doing anything wrong. According to Stripe&apos;s own published account review criteria, these are the clearest named triggers:
        </p>
        <Table head={["Trigger", "What it looks like", "Why it matters to the processor"]} rows={triggerRows} />
        <Figure
          name="threshold"
          alt="Bar graphic showing a healthy dispute rate range below the 0.75 percent threshold and an elevated risk zone above it"
        />
        <p>
          A sales increase lands in the first row directly, and it frequently triggers a second review on its own: a growing business often sees its average ticket size and sometimes its delivery timelines shift at the same time, which can stack two or three of these triggers into a single review.
        </p>

        <h2 className={h2}>What documents get requested</h2>
        <p>
          The specific list varies by provider and by how far your activity has moved from your original profile, but based on processors&apos; own published account review guidance, the most commonly requested items are:
        </p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong className={strong}>Recent bank statements or prior processor statements</strong>, typically covering the last one to three months</li>
          <li><strong className={strong}>Updated financial information</strong>: current bank balance, transaction history, and in some cases formal financial statements or management accounts</li>
          <li><strong className={strong}>For physical goods businesses</strong>: dated, non-stock inventory photos along with supplier purchase orders or shipment tracking from the last 60 days</li>
          <li><strong className={strong}>Business model detail</strong>: how funds flow through the business, vendor relationships, and fulfillment or delivery policies</li>
          <li><strong className={strong}>For nonprofits</strong>: an IRS 501(c) determination letter</li>
        </ul>

        <h2 className={h2}>What happens to your funds during the review</h2>
        <Figure
          name="timeline"
          alt="Timeline of a document review: the processor sends a document request, the business submits a complete response, the processor verifies it, and processing continues or a reserve is set"
        />
        <p>
          Most reviews end with processing continuing as normal once the requested information is submitted and verified. For businesses the processor considers higher risk, the more common outcome isn&apos;t account closure, it&apos;s a reserve: a portion of each transaction held back for a set period as ongoing security, rather than released immediately. This is a materially less severe outcome than a frozen account, and it&apos;s the standard tool processors use to keep working with a growing business while managing their own exposure. Account closure over a routine volume-based review is comparatively rare; it&apos;s far more associated with undisclosed business model changes or sustained high dispute rates than with growth on its own.
        </p>
        <p>
          Linking a business bank account directly to your payment processor, where that option exists, has also been shown to reduce how often these reviews get triggered in the first place, since it gives the processor an ongoing, verified view of your cash flow rather than relying on periodic snapshots.
        </p>

        <h2 className={h2}>How to respond fast and clear the review</h2>
        <Figure
          name="checklist"
          alt="Five-step checklist for responding to a payment processor document request: read the request, pull real documents, explain the growth, submit everything at once, and ask what happens next"
        />
        <ol className="list-decimal pl-6 space-y-2">
          <li><strong className={strong}>Read the request fully before responding.</strong> Processors typically specify exactly what&apos;s needed and for what period. A response that covers only part of the request usually triggers a second round-trip instead of resolving things in one pass.</li>
          <li><strong className={strong}>Pull real, current documents, not summaries.</strong> Bank statements and processing statements should be the actual exported documents from your bank or your prior processor, not a manually typed summary.</li>
          <li><strong className={strong}>Explain the growth in plain language.</strong> A short note describing what changed (a new sales channel, a seasonal spike, a new product line) gives the reviewer context that raw numbers alone don&apos;t provide.</li>
          <li><strong className={strong}>Submit everything in a single, complete response.</strong> Piecemeal submissions are consistently the slowest path through a review; providers generally process a complete package faster than a trickle of partial documents.</li>
          <li><strong className={strong}>Ask directly what happens next.</strong> If a reserve is going to be applied, ask for the percentage and the holding period in writing, so you can plan your cash flow around it rather than being surprised by it.</li>
        </ol>

        <h2 className={h2}>How to reduce review friction on future growth</h2>
        <p>
          Growth isn&apos;t something to slow down to avoid scrutiny, but a few habits make each future review faster:
        </p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong className={strong}>Tell your processor about material changes before they show up in the numbers.</strong> A new product line, a new sales channel, or a jump in average order value flagged proactively is reviewed faster than one discovered through automated monitoring.</li>
          <li><strong className={strong}>Keep your dispute rate below industry benchmarks.</strong> Staying meaningfully under the roughly 0.75% threshold processors use as a risk marker keeps volume growth from compounding with a second, separate risk flag.</li>
          <li><strong className={strong}>Keep documentation current on a rolling basis</strong>, using the same preparation habits outlined in our guide on{" "}
            <Link href="/insights/proof-of-business-activity" className={link}>proof of business activity requests</Link>, so a request for updated records is a five-minute task rather than a scramble.</li>
          <li><strong className={strong}>Pick a provider whose risk appetite matches your growth trajectory from the start.</strong> A business scaling quickly into higher ticket sizes or new verticals will see materially fewer of these reviews with a processor built for growth-stage risk than with a generic small-business PayFac.</li>
        </ul>

        <h2 className={h2}>The upside of a clean review</h2>
        <p>
          A document request tied to genuine growth, handled completely and promptly, typically strengthens your standing with a processor rather than weakening it. It updates your account&apos;s risk profile to reflect reality, which is precisely what prevents a much more disruptive hold later, when the gap between your declared and actual activity has widened further. Treating the request as routine account maintenance, not an accusation, is the accurate read in the overwhelming majority of cases.
        </p>

        <h2 className={h2}>FAQ</h2>
        <div>
          {faqs.map((faq) => (
            <div key={faq.question}>
              <h3 className={h3}>{faq.question}</h3>
              <p>{faq.answer}</p>
            </div>
          ))}
        </div>

        <p className="mt-12 pt-8 border-t border-border">
          If document requests are becoming a recurring cost of growing your business,{" "}
          <Link href="/contact" className={link}>talk to our payments team at ChosePayments</Link> for a free assessment of a processor built for your actual growth trajectory.
        </p>
      </div>
    </InsightsArticleLayout>
  );
};

export default SalesIncrease;
