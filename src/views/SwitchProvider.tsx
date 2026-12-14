'use client'
import { ReactNode } from 'react';
import Link from 'next/link';
import InsightsArticleLayout from "@/components/InsightsArticleLayout";
import FAQSchema from "@/components/FAQSchema";
import { GROWTH_ARTICLE_AUTHOR } from "@/components/ArticleByline";
import { BOOKING_URL } from "@/lib/booking";

// Sales page on switching payment processors, on the insight article
// template so it can show a byline, cover, tables, images and FAQ.
// Copy, schema and links follow the owner brief
// (switch-payment-provider-instructions.md). URL unchanged.

const BASE_URL = "https://chosepayments.com";
const PATH = "/switch-payment-provider";
const HEADLINE = "Switch Payment Processors Without Getting Stuck, Charged or Frozen";
const DESCRIPTION =
  "Switching payment processors? Check exit fees, terminal leases and auto-renewals first, then follow 8 steps to switch without losing sales or payouts.";
// Go-live date. Update here and in the byline if the page ships later.
const PUBLISHED = "2026-12-14";
const IMG = "/insights/switch-payment-provider";

const faqs = [
  {
    question: "How do I switch payment processors?",
    answer:
      "Read your current contract first, then get approved by the new provider. Plan how to move saved cards and subscriptions. Run both side by side and give written notice. Keep the old account reachable for chargebacks.",
  },
  {
    question: "How much does it cost to leave a payment processor?",
    answer:
      "Flat early termination fees are often around $300 to $500. Some contracts use liquidated damages instead, which can cost far more. Terminal leases are usually separate and may not be cancellable.",
  },
  {
    question: "What are liquidated damages in a merchant agreement?",
    answer:
      "It is an exit fee based on what the processor expects to lose. It is often your average monthly fees multiplied by the months left. It can reach tens of thousands of dollars.",
  },
  {
    question: "Can I cancel a credit card terminal lease?",
    answer:
      "Often not. Many terminal leases are separate, non-cancellable contracts with a finance company. Check your lease before you switch processors.",
  },
  {
    question: "Will I lose my customers' saved cards if I switch?",
    answer:
      "Not always. Some processors securely transfer stored card data to a new provider. If yours won't, you'll need to ask customers to re-enter their cards.",
  },
  {
    question: "How long should I keep my old merchant account open?",
    answer:
      "Plan for about 120 days. Visa cardholders can usually dispute payments for up to 120 days. Your contract may also make you liable for chargebacks after closing.",
  },
];

// Article schema as supplied in the brief (layout schema off).
const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: HEADLINE,
  description: DESCRIPTION,
  image: [
    `${BASE_URL}${IMG}-cover.webp`,
    `${BASE_URL}${IMG}-exit-fees.webp`,
    `${BASE_URL}${IMG}-steps.webp`,
  ],
  author: {
    "@type": "Person",
    name: "Madalsa Bhat",
    jobTitle: "Growth Expert",
    url: `${BASE_URL}/about`,
  },
  publisher: {
    "@type": "Organization",
    name: "ChosePayments",
    logo: { "@type": "ImageObject", url: `${BASE_URL}/logo-mark.png` },
  },
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  mainEntityOfPage: { "@type": "WebPage", "@id": `${BASE_URL}${PATH}` },
  keywords:
    "how to switch payment processors, switch credit card processor, early termination fee merchant account, cancel merchant account contract",
};

const sources = [
  ["CardFellow: Merchant services contract clauses to watch", "https://www.cardfellow.com/blog/beware-of-these-merchant-services-contract-clauses"],
  ["Helcim: Avoiding early termination fees", "https://www.helcim.com/guides/early-termination-fees-guide/"],
  ["Merchant Maverick: Liquidated damages explained", "https://www.merchantmaverick.com/liquidated-damages-expensive-early-termination-fee-ever"],
  ["Merchant Cost Consulting: Liquidated damages in payment processing", "https://merchantcostconsulting.com/lower-credit-card-processing-fees/liquidated-damages-in-payment-processing/"],
  ["Maryland Department of Labor: Credit card processors", "https://labor.maryland.gov/finance/industry/frcreditcardproc.shtml"],
  ["New York Attorney General: Northern Leasing ruling (2020)", "https://ag.ny.gov/press-release/2020/attorney-general-james-wins-lawsuit-against-northern-leasing-systems-delivering"],
  ["New York Attorney General: $4.6 million for small businesses (2024)", "https://ag.ny.gov/press-release/2024/attorney-general-james-secures-over-46-million-small-businesses-northern-leasing"],
  ["University of Vermont Consumer Assistance Program: Equipment leases", "https://www.uvm.edu/node/245827"],
  ["FTC: Small business card processing scams", "https://www.ftc.gov/node/54445"],
  ["Stripe: Import payment data", "https://docs.stripe.com/get-started/data-migrations/pan-import"],
  ["Stripe: Request a payment data export", "https://docs.stripe.com/get-started/data-migrations/pan-export"],
  ["Stripe: How to switch payment processors", "https://stripe.com/en-pt/resources/more/how-to-switch-payment-processors"],
  ["Chargebacks911: Visa chargeback time limits", "https://chargebacks911.com/chargeback-rules/chargeback-time-limits/visa-chargeback-time-limit/"],
];

const exitFeeRows: ReactNode[][] = [
  ["Flat fee", "One fixed charge", "Often around $300 to $500"],
  ["Prorated fee", "Shrinks as your contract nears its end", "Depends on months left"],
  ["Liquidated damages", "Your average monthly fees × months left on the contract", "Can reach tens of thousands"],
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

// WebP on the page, PNG as fallback. Width and height are set per image so
// the layout doesn't shift while it loads.
const Figure = ({ name, alt, width, height }: { name: string; alt: string; width: number; height: number }) => (
  <picture>
    <source srcSet={`${IMG}-${name}.webp`} type="image/webp" />
    <img
      src={`${IMG}-${name}.png`}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      className="w-full h-auto rounded-lg border border-border my-8"
    />
  </picture>
);

const SwitchProvider = () => {
  return (
    <InsightsArticleLayout
      title="Switch Payment Processors"
      description={DESCRIPTION}
      category={{ name: "Fees & Costs", slug: "fees" }}
      publishedTime={PUBLISHED}
      modifiedTime={PUBLISHED}
      author={GROWTH_ARTICLE_AUTHOR}
      showArticleSchema={false}
      showInlineCTA={false}
      breadcrumbSchemaItems={[
        { name: "Home", url: "/" },
        { name: "Insights", url: "/insights" },
        { name: "Switch Payment Processors", url: PATH },
      ]}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema).replace(/</g, "\\u003c") }} />
      <FAQSchema faqs={faqs} />

      <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6">{HEADLINE}</h1>
      <div className="mb-8 text-sm text-muted-foreground italic">
        <div>Author: Madalsa Bhat - Growth Expert</div>
        <div>Published date: 14/12/2026</div>
      </div>

      {/* WebP on the page, JPEG as fallback. The cover is the largest element
          on load (LCP), so it is fetched first and not lazy-loaded. */}
      <picture>
        <source srcSet={`${IMG}-cover.webp`} type="image/webp" />
        <img
          src={`${IMG}-cover.jpg`}
          alt="Illustration of a ginger cat in sunglasses and a green hoodie flipping a switch from off to on, next to the title Switch Payment Provider: When, Why and How?"
          width={1672}
          height={941}
          fetchPriority="high"
          className="w-full h-auto rounded-lg border border-border mb-8"
        />
      </picture>

      <div className="text-muted-foreground space-y-6">
        <p>
          You know your processor isn&apos;t working. The fees keep creeping up. Or a payout got held without warning. Or you&apos;ve simply outgrown the setup you started with.
        </p>
        <p>
          So why haven&apos;t you switched? For most founders, it&apos;s fear. Fear of an exit fee buried in the contract. Fear of losing saved cards. Fear of a week with no payouts.
        </p>
        <p>
          Those fears are reasonable. But every one of them can be planned for. This page shows you how to switch payment processors without the nasty surprises.
        </p>
        <p>
          <strong className={strong}>Quick answer:</strong> Before you switch, check four things in your current contract. Check the term, renewal date, exit fee and any equipment lease. Open and test your new account before you cancel the old one. Move saved cards and subscriptions carefully. Keep the old account reachable for about 120 days, because chargebacks can still arrive.
        </p>

        <h2 className={h2}>5 signs it&apos;s time to switch</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <strong className={strong}>Your effective rate keeps rising.</strong> Small increases add up to real money every month. Our guide to{" "}
            <Link href="/insights/credit-card-processing-fees-small-business" className={link}>credit card processing fees</Link> shows what normal looks like in 2026.
          </li>
          <li>
            <strong className={strong}>Your payouts get held.</strong> One surprise hold can stop payroll and stock orders. If PayPal is holding your money, start with our{" "}
            <Link href="/insights/paypal-money-on-hold" className={link}>PayPal money on hold guide</Link>.
          </li>
          <li><strong className={strong}>You&apos;ve outgrown a flat rate.</strong> Once you pass $250,000 a year, interchange-plus often costs less.</li>
          <li><strong className={strong}>Your provider doesn&apos;t fit your business.</strong> Restaurants, marketplaces and high-risk sellers often need a specialist.</li>
          <li><strong className={strong}>Support goes quiet when you need it.</strong> Waiting days for an email about a frozen payout is a business risk.</li>
        </ul>
        <p>
          Comparing options already? See our{" "}
          <Link href="/insights/square-alternatives" className={link}>Square alternatives</Link> or{" "}
          <Link href="/insights/high-risk-merchant-account-providers" className={link}>high risk merchant account providers</Link> guides.
        </p>

        <h2 className={h2}>Check your contract before you do anything else</h2>
        <p>
          The contract decides what leaving costs. Find it before you call anyone. Look for sections called &quot;Term&quot;, &quot;Termination&quot; or &quot;Early Termination Fee&quot;. Also check the definitions at the back.
        </p>

        <h3 className={h3}>1. The term and auto-renewal</h3>
        <p>Many processing contracts run for at least three years. Most also renew automatically unless you cancel in writing.</p>
        <p>
          A typical auto-renewal clause adds another year after the first term ends. Miss the cancellation window, and you may be locked in for twelve more months.
        </p>
        <p>
          <strong className={strong}>What to do:</strong> note your renewal date and notice period. Put a reminder in your calendar 90 days before it.
        </p>

        <h3 className={h3}>2. The early termination fee</h3>
        <p>An early termination fee is what you pay for leaving before your term ends. It comes in three main forms:</p>
        <Figure
          name="exit-fees"
          width={1600}
          height={800}
          alt="Three types of early termination fee: a flat fee, often $300 to $500; a prorated fee that depends on months left; and liquidated damages, for example $3,500 a month times 20 months equals $70,000."
        />
        <Table head={["Type", "How it works", "Typical cost"]} rows={exitFeeRows} />
        <p>
          Liquidated damages are the dangerous one. Here is an example from a payments consultancy. A business paying $3,500 a month with 20 months left would owe $70,000.
        </p>
        <p>See &quot;liquidated damages&quot; in your contract? Get advice before you cancel.</p>
        <p>Some states limit these fees. Maryland, for example, caps early termination fees at $500.</p>

        <h3 className={h3}>3. Equipment leases</h3>
        <p>
          This is the trap that catches the most small businesses. Card terminal leases are often separate contracts with a separate finance company. Cancelling your processor does not cancel the lease.
        </p>
        <p>
          The numbers can be brutal. A terminal often costs a few hundred dollars to buy. One payments analyst found a typical lease of $60 a month for 48 months. That is $2,880 for a machine worth around $300 to $400.
        </p>
        <p>
          Many of these leases are marked non-cancellable and include a personal guarantee. New York&apos;s Attorney General won a court case against one such company, Northern Leasing. The court found it trapped small businesses in overpriced, uncancellable terminal leases.
        </p>
        <p>
          <strong className={strong}>What to do:</strong> check whether you own, rent or lease your terminals. If you lease, find the lease contract and its end date.
        </p>

        <h3 className={h3}>4. Minimums and other ongoing fees</h3>
        <p>
          Some contracts charge a monthly minimum if your fees fall below a set amount. Others add PCI, statement or annual fees. These usually stop when the account closes. Confirm it in writing.
        </p>

        <h2 className={h2}>Does switching actually pay off?</h2>
        <p>Run the numbers before you move. The test is simple: how long until your savings cover the cost of leaving?</p>
        <p>Say you process $40,000 a month. A new provider saves you 0.4%. That is $160 a month.</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong className={strong}>With a $495 flat exit fee,</strong> you break even in about three months.</li>
          <li><strong className={strong}>With $3,000 left on a terminal lease,</strong> you break even in about 19 months.</li>
          <li><strong className={strong}>With liquidated damages,</strong> you may be better off waiting for your renewal date.</li>
        </ul>
        <p>Waiting can be the smart move. Use the time to plan, so you switch the day the contract allows it.</p>
        <p>
          Not sure what you&apos;re really paying today? Send us your statement for a{" "}
          <Link href="/statement-review" className={link}>free hidden fee check</Link>. We&apos;ll show you your effective rate and what leaving would cost.
        </p>

        <h2 className={h2}>How to switch payment processors in 8 steps</h2>
        <Figure
          name="steps"
          width={1600}
          height={760}
          alt="Eight steps to switch payment processors: read your contract, get approved first, plan saved cards, rebuild subscriptions, run side by side, update connections, give written notice, and keep the old account for about 120 days."
        />
        <ol className="list-decimal pl-6 space-y-2">
          <li><strong className={strong}>Read your contract.</strong> Note the term, renewal date, notice period, exit fee and any lease.</li>
          <li><strong className={strong}>Choose and get approved first.</strong> Open your new account before you touch the old one. Approval can take days.</li>
          <li><strong className={strong}>Plan your saved cards.</strong> Some processors can securely transfer stored card data to a new provider. Others can&apos;t. Ask both sides before you start.</li>
          <li><strong className={strong}>Rebuild subscriptions.</strong> Stripe, for example, can import saved cards but not subscriptions. Those must be recreated.</li>
          <li><strong className={strong}>Run both accounts side by side.</strong> Send a share of payments through the new account for a week or two.</li>
          <li><strong className={strong}>Update every connection.</strong> Check your website, invoicing tool, booking system and accounting software.</li>
          <li><strong className={strong}>Give written notice.</strong> Follow the exact process in your contract, and keep proof you sent it.</li>
          <li><strong className={strong}>Keep the old account reachable.</strong> Refunds and chargebacks can still land for months after you leave.</li>
        </ol>

        <h3 className={h3}>What about saved cards and recurring billing?</h3>
        <p>
          This is where most switches go wrong. If you bill customers monthly, you can&apos;t just ask everyone to re-enter their card.
        </p>
        <p>
          Some providers will transfer stored card data directly to your new processor. Stripe, for example, exports card data only to another PCI Level 1 compliant processor. If your old provider won&apos;t transfer card data, plan a re-collection campaign. Give customers a simple link, a deadline and a reminder.
        </p>

        <h3 className={h3}>Why keep the old account open for a while?</h3>
        <p>
          Cardholders can usually dispute a Visa payment for up to 120 days. That window can run longer for goods or services delivered later.
        </p>
        <p>
          Your contract also likely says you still owe chargebacks after the account closes. Your old provider may keep any reserve until that window passes. Don&apos;t plan around that money arriving quickly.
        </p>

        <h2 className={h2}>Choose your next provider so you never have to do this again</h2>
        <p>Switching is the perfect moment to fix the root problem. Before you sign anything new, ask:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>Is the pricing flat, interchange-plus or tiered?</li>
          <li>How long is the term, and what does leaving cost?</li>
          <li>Is there a reserve, and when does it end?</li>
          <li>Can I buy my hardware instead of leasing it?</li>
          <li>Will you transfer my saved cards if I leave one day?</li>
          <li>Do you accept my industry in writing?</li>
        </ul>
        <p>The best contract is one you could walk away from. If a provider won&apos;t put its exit terms in writing, keep looking.</p>
        <p>
          <Link href="/assessment" className={link}>Find my payment processor</Link> takes five quick questions. It matches you to the provider types that fit your business.
        </p>

        <h2 className={h2}>Let us look before you leap</h2>
        <p>Switching processors is a one-time decision with years of consequences. A second pair of eyes can save you thousands.</p>
        <p>We help US businesses:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>Read their contract and work out the real cost of leaving</li>
          <li>Spot hidden fees and rate creep on their statements</li>
          <li>Find providers that fit their volume, industry and risk</li>
          <li>Plan the switch so payments and payouts keep flowing</li>
        </ul>
        <p>
          <Link href="/contact" className={link}>Write to us</Link> with your situation. Or{" "}
          {/* Same link and attributes as the navigation's "Book a call", so the
              site-wide listeners fire cta_click (cta_type "call") and open the booking panel. */}
          <a href={BOOKING_URL} data-cta="call" data-placement="end" target="_blank" rel="noopener noreferrer" className={link}>book a free call</a>{" "}
          and we&apos;ll go through your contract and options together.
        </p>

        <h2 className={h2}>Frequently asked questions</h2>
        <div>
          {faqs.map((faq) => (
            <div key={faq.question}>
              <h3 className={h3}>{faq.question}</h3>
              <p>{faq.answer}</p>
            </div>
          ))}
        </div>

        <h2 className={h2}>Sources and references</h2>
        <ul className="list-disc pl-6 space-y-2">
          {sources.map(([text, href]) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noopener" className={link}>{text}</a>
            </li>
          ))}
        </ul>
        <p>
          <em>Facts checked on 09/12/2026. Contract terms vary, so always read your own agreement.</em>
        </p>
      </div>
    </InsightsArticleLayout>
  );
};

export default SwitchProvider;
