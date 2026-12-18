'use client'
import { ReactNode } from 'react';
import Link from 'next/link';
import InsightsArticleLayout from "@/components/InsightsArticleLayout";
import FAQSchema from "@/components/FAQSchema";

// US guide: what proof of business activity is, what processors accept and
// why they ask. Copy and schema follow the owner brief
// (proof-of-business-activity.md). Replaces the short Lovable-era page at the
// same URL.

const BASE_URL = "https://chosepayments.com";
const SLUG = "proof-of-business-activity";
const PATH = `/insights/${SLUG}`;
const HEADLINE = "What is proof of business activity? What payment processors accept and why they ask";
const DESCRIPTION =
  "Payment processor asking for proof of business activity? Learn what counts as valid proof, why providers require it, and how to prepare it fast.";
// Date set in the brief. Update here and in the byline if needed.
const PUBLISHED = "2026-12-17";
const IMG = "/insights/proof-of-business-activity";

const faqs = [
  {
    question: "What counts as proof of business activity?",
    answer:
      "Documents showing your business legally exists (articles of incorporation, EIN letter, business license) combined with documents showing it's currently operating (recent bank or processing statements, customer invoices, signed contracts, or dated inventory photos for physical goods businesses).",
  },
  {
    question: "Why does my payment processor need proof my business is active?",
    answer:
      "Processors and their sponsoring banks are required to verify the businesses they process for under anti-money-laundering and know-your-business obligations. A request for proof of activity confirms your account reflects a real, ongoing business rather than a dormant or shell entity.",
  },
  {
    question: "How long does a proof of business activity review take?",
    answer:
      "Timelines vary by provider and aren't always published upfront, but a complete, accurate submission is consistently the single biggest factor in how fast a review clears. Partial or expired documentation is the most common cause of delay.",
  },
  {
    question: "Will my payouts stay paused during the review?",
    answer:
      "Generally, yes. Processors typically pause payouts, not the ability to keep processing new transactions, while a proof of activity review is pending, and release the hold once the submission is verified.",
  },
  {
    question: "What if I don't have formal business registration yet?",
    answer:
      "Requirements vary by processor and business structure. Sole proprietors and newer businesses should ask their provider directly which documents substitute for formal incorporation paperwork, since requirements differ for an LLC, a corporation, and an unregistered sole proprietorship.",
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
    `${BASE_URL}${IMG}-why.webp`,
    `${BASE_URL}${IMG}-checklist.webp`,
    `${BASE_URL}${IMG}-evidence.webp`,
  ],
  articleSection: "Compliance",
  keywords:
    "proof of business activity, what is proof of business activity, proof of business existence, proof of business ownership, kyb verification, business verification documents",
};

const documentRows: ReactNode[][] = [
  ["Formation and registration", "Legal existence", "Articles of incorporation or organization, state business registration, EIN confirmation letter (IRS Form CP 575 or 147C)"],
  ["Licensing", "Legal authority to operate", "State or local business license, industry-specific permit"],
  ["Ownership and control", "Who runs the business", "Beneficial owner government-issued ID, operating agreement or bylaws listing officers"],
  ["Active operations", "The business is trading now", "Recent bank or prior processor statements, itemized customer invoices, signed contracts, dated inventory photos (for physical goods)"],
  ["Business address", "Where the business operates", "Utility bill, lease agreement, or business bank statement showing the business address"],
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

const ProofOfBusinessActivity = () => {
  return (
    <InsightsArticleLayout
      title="Proof of Business Activity"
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
        { name: "Proof of Business Activity", url: PATH },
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
          alt="A document checklist card showing five accepted proof of business activity items, each with a green checkmark"
          width={1600}
          height={900}
          fetchPriority="high"
          className="w-full h-auto rounded-lg border border-border mb-8"
        />
      </picture>

      <div className="text-muted-foreground space-y-6">
        <p>
          Your payment processor&apos;s dashboard shows a new request: submit proof of business activity, or your payouts stay paused. It&apos;s a common ask, and it isn&apos;t a sign you&apos;ve done anything wrong. It&apos;s a routine part of how every regulated payment provider in the US verifies that the businesses it processes payments for are real, operating, and not a shell used to move illicit funds.
        </p>
        <p>
          This guide explains exactly what counts as valid proof, why it&apos;s required, and how to get it turned around fast so your payouts resume.
        </p>

        <h2 className={h2}>What does proof of business activity actually mean?</h2>
        <p>
          Proof of business activity is documentation that shows your business is a real, operating entity doing the kind of commercial activity it claimed when it signed up for payment processing. It&apos;s different from simply proving your business exists on paper. A dormant LLC can have a certificate of formation and still never have shipped a product or taken on a client. Proof of activity closes that gap: it shows the business is actually trading.
        </p>
        <p>
          Processors group this request under a broader practice called Know Your Business (KYB) verification, the business equivalent of the identity checks (KYC) applied to individual customers. According to{" "}
          <a href="https://stripe.com/resources/more/know-your-business-kyb" target="_blank" rel="noopener" className={link}>Stripe&apos;s own explanation of KYB</a>, the process typically involves confirming a business&apos;s legal name, registration number, and structure against official registries, reviewing incorporation documents and licenses, identifying the people who own or control the business, and screening against sanctions lists, all before deciding the business is safe to work with.
        </p>

        <h2 className={h2}>Why payment processors require this</h2>
        <p>
          Payment processors in the US operate under anti-money laundering (AML) obligations that flow down from their sponsoring banks and the card networks. Banks and other regulated financial institutions are required, under the Treasury&apos;s Customer Due Diligence framework at{" "}
          <a href="https://www.fincen.gov/resources/statutes-and-regulations/cdd-rule-faqs" target="_blank" rel="noopener" className={link}>31 CFR 1010.230</a>, to identify and verify the beneficial owners of the legal entity customers they bank, meaning anyone who owns 25% or more of the business plus at least one person who controls it. Processors and the acquiring banks behind them build their own KYB programs around this same standard, even when they aren&apos;t themselves a directly covered institution, because the bank that ultimately settles your funds requires it of everyone in the chain.
        </p>
        <Figure
          name="why"
          alt="Three badge cards explaining why providers ask for proof of business activity: know your business, anti-money laundering, and fraud prevention"
        />
        <p>
          There&apos;s a practical fraud reason too. Shell companies, synthetic identities, and dormant accounts suddenly turned on for a burst of transactions are a known laundering pattern. A request for proof of activity is the processor&apos;s way of confirming you&apos;re a real, ongoing business, not a pass-through account.
        </p>

        <h2 className={h2}>Documents that count as proof of business activity</h2>
        <p>
          Not every document in your filing cabinet qualifies. Processors are generally looking for evidence that falls into two buckets: proof your business legally exists, and proof it is operating today.
        </p>
        <Table head={["Document type", "What it proves", "Common examples"]} rows={documentRows} />
        <p>
          Recency matters more than most business owners expect. A certificate of incorporation from five years ago proves your business existed once; it says nothing about whether it&apos;s still trading today. That&apos;s why processors lean so heavily on the &quot;active operations&quot; row of the table above, and why banking regulators expect the same pattern internally. Guidance written for bank examiners on merchant processing describes exactly this practice: banks are expected to verify a merchant&apos;s actual activity periodically, not just once at account opening, and to re-check it whenever something in the account&apos;s behavior shifts.
        </p>
        <p>
          For physical goods businesses specifically, processors increasingly ask for real-time evidence rather than paperwork alone. Stripe&apos;s own account review guidance, for example, asks flagged merchants to submit recent, dated photos of non-stock inventory along with supplier purchase orders or shipment tracking from the last 60 days, a much higher bar than a certificate of incorporation alone, precisely because that combination is harder to fabricate than a document.
        </p>

        <h2 className={h2}>What happens if you don&apos;t respond</h2>
        <p>
          Processors generally frame this step as a prerequisite to continued processing rather than a punishment, but the practical effect is the same either way: your payouts stay paused until the review clears. According to Stripe&apos;s own guidance on these requests, submitted information is used solely for underwriting purposes and shared internally only on a need-to-know basis, and submitting it promptly is what shortens the delay. Processors don&apos;t typically publish a hard deadline before an account is closed outright, but an unanswered request left open for weeks is far more likely to escalate into a full account review or closure than a prompt, complete response.
        </p>

        <h2 className={h2}>How to prepare proof of business activity before you&apos;re asked</h2>
        <Figure
          name="checklist"
          alt="Five-step checklist for preparing proof of business activity in advance, before a provider requests it"
        />
        <ol className="list-decimal pl-6 space-y-2">
          <li><strong className={strong}>Keep your formation documents in one folder.</strong> Articles of incorporation, your EIN letter, and your current business license should be scanned and ready to send within minutes, not days.</li>
          <li><strong className={strong}>Save a rolling 90 days of bank or processing statements.</strong> These are the single most requested item because they show ongoing transaction activity, not a one-time snapshot.</li>
          <li><strong className={strong}>Keep recent customer-facing proof on hand.</strong> A handful of real invoices, signed contracts, or order confirmations from the last 60 to 90 days go a long way toward demonstrating the business is actively trading.</li>
          <li><strong className={strong}>Photograph physical inventory periodically</strong>, especially if you sell physical goods. Dated, non-stock photos are specifically called out in processor account review requests and are hard to produce quickly if you haven&apos;t planned ahead.</li>
          <li><strong className={strong}>Update your processor whenever something material changes</strong>: new product line, new business address, new majority owner. A review triggered by a mismatch between what you told the processor and what they observe takes far longer to clear than one triggered by routine monitoring.</li>
        </ol>
        <Figure
          name="evidence"
          alt="Two-column comparison card contrasting strong proof of business activity (recent, dated, business-named) with weak proof (expired, personal, undated)"
        />

        <h2 className={h2}>Common mistakes that slow down a review</h2>
        <p>
          A surprising share of delays come from avoidable errors rather than genuinely missing documentation. Submitting a document that&apos;s expired, submitting only a partial response and waiting for a follow-up request rather than sending everything requested at once, or submitting a personal bank statement instead of a business one are the three most common reasons a review drags past its expected timeline. Submitting everything requested, completely, in a single response is consistently the fastest way through this process.
        </p>

        <h2 className={h2}>When proof of activity requests signal a bigger mismatch</h2>
        <p>
          If this isn&apos;t the first time your provider has asked you to re-verify your business, it&apos;s worth asking whether the underlying issue is your business model against their risk appetite, rather than a documentation gap. Businesses in categories providers consider higher risk, or those with irregular transaction patterns relative to what was declared at signup, tend to see these requests repeat. If that sounds familiar, a provider built for your actual risk profile, rather than another round of paperwork with the same one, is usually the faster fix.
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
          If repeated document requests are becoming a pattern, not a one-off,{" "}
          <Link href="/contact" className={link}>talk to our payments team at ChosePayments</Link> for a free assessment of whether your current provider is the right long-term fit for your business.
        </p>
      </div>
    </InsightsArticleLayout>
  );
};

export default ProofOfBusinessActivity;
