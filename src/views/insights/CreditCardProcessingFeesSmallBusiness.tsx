'use client'
import { ReactNode } from 'react';
import Link from 'next/link';
import InsightsArticleLayout from "@/components/InsightsArticleLayout";
import FAQSchema from "@/components/FAQSchema";
import { GROWTH_ARTICLE_AUTHOR } from "@/components/ArticleByline";
import { BOOKING_URL } from "@/lib/booking";

// US guide: what credit card processing fees cost a small business in 2026.
// Copy, schema and links follow the owner brief
// (credit-card-processing-fees-small-business-instructions.md).

const BASE_URL = "https://chosepayments.com";
const SLUG = "credit-card-processing-fees-small-business";
const PATH = `/insights/${SLUG}`;
const HEADLINE = "Credit Card Processing Fees for Small Business: What You Really Pay in 2026";
const DESCRIPTION =
  "What credit card processing fees really cost a US small business in 2026: real rates, where each fee goes, hidden charges and 9 ways to pay less.";
// Go-live date. Update here and in the byline if the page ships later.
const PUBLISHED = "2026-12-02";
const IMG = "/insights/credit-card-processing-fees";

const faqs = [
  {
    question: "What are typical credit card processing fees for a small business?",
    answer:
      "Most small businesses pay between 1.5% and 3.5% per card payment. Flat-rate providers charge about 2.3% to 3.5% plus a fixed fee. Your real cost depends on your card mix and how you take payments.",
  },
  {
    question: "What is the cheapest way to accept credit cards?",
    answer:
      "For in-person sales, tapped or dipped cards are cheapest. For larger businesses, interchange-plus pricing often beats flat rates. Avoid typed-in payments where you can.",
  },
  {
    question: "Why are my credit card fees so high?",
    answer:
      "Common reasons are typed-in payments, premium rewards cards and tiered pricing. Hidden monthly fees and rate creep also push costs up. A statement review shows exactly where the money goes.",
  },
  {
    question: "Can I charge customers a credit card fee?",
    answer:
      "In most states, yes, within Visa and Mastercard's rules. You can't surcharge debit cards, and Visa caps surcharges at 3%. Some states ban or restrict surcharging.",
  },
  {
    question: "What is interchange?",
    answer:
      "Interchange is the fee paid to the bank that issued your customer's card. Visa and Mastercard set the rates. It is usually the biggest part of your processing fee.",
  },
  {
    question: "Can I negotiate credit card processing fees?",
    answer:
      "Yes, but only your processor's markup. Interchange and network fees are set by the card networks. Interchange-plus pricing shows the markup, so it is easier to negotiate.",
  },
];

// Article schema as supplied in the brief (layout schema off).
const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: HEADLINE,
  description: DESCRIPTION,
  image: [
    `${BASE_URL}/insights/credit-card-processing-fees-small-business-cover.webp`,
    `${BASE_URL}${IMG}-split.webp`,
    `${BASE_URL}${IMG}-30k.webp`,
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
    "credit card processing fees small business, credit card processing fees, credit card processing fee, small business credit card processing fees, credit card processing fees for small business, lowest credit card processing fees for small business",
};

const sources = [
  ["Nilson Report: Merchant processing fees coverage", "https://nilsonreport.com/merchant-processing-fees-industry-investment/"],
  ["Merchants Payments Coalition via Inside Outdoor: Swipe fees reach record $198.25 billion", "https://insideoutdoor.com/?p=79926"],
  ["The Motley Fool: Average credit card processing fees and costs in America", "https://www.fool.com/money/research/average-credit-card-processing-fees-costs-america/"],
  ["Wells Fargo: Payment network pass-through fee schedule", "https://wellsfargo.com/merchantpassthroughfees"],
  ["Square: US pricing", "https://squareup.com/us/en/pricing"],
  ["Square: Free POS software and custom rates", "https://squareup.com/us/en/the-bottom-line/operating-your-business/free-pos-software"],
  ["Stripe: US pricing and dispute fees", "https://stripe.com/pricing"],
  ["PayPal: US business pricing", "https://www.paypal.com/us/business/fees"],
  ["Clover: Retail pricing", "https://www.clover.com/pricing/retail"],
  ["Visa: Merchant surcharging considerations and requirements", "https://www.visa.cl/content/dam/VCOM/global/support-legal/documents/merchant-surcharging-considerations-and-requirements.pdf"],
  ["Payments Dive: Court approves Visa and Mastercard settlement", "https://www.paymentsdive.com/news/court-approves-visa-mastercard-settlement/822440/"],
  ["PYMNTS: Visa and Mastercard final approval hearing", "https://www.pymnts.com/credit-cards/2026/visa-and-mastercard-hearing-puts-premium-card-pilots-on-the-line/"],
  ["Consumer Finance Monitor: Eighth Circuit invalidates debit fee cap", "https://www.consumerfinancemonitor.com/2026/10/28/eighth-circuit-invalidates-federal-reserves-21-cent-debit-card-interchange-fee-cap-holding-that-the-durbin-amendment-requires-a-transaction-specific-cost-analysis/"],
];

const rateRows: ReactNode[][] = [
  ["Square (Free plan)", "2.6% + 15¢", "Varies by product", "3.5% + 15¢"],
  ["Stripe", "Not listed", "2.9% + 30¢", "2.9% + 30¢, plus 0.5%"],
  ["PayPal (cards)", "2.29% + 9¢", "2.99% + 49¢", "3.49% + 9¢"],
  ["PayPal (PayPal and Venmo buttons)", "Not listed", "3.49% + 49¢", "Not listed"],
  ["Clover", "2.3% to 2.6% + 10¢", "Not listed", "3.5% + 10¢"],
];

const exampleRows: ReactNode[][] = [
  ["Square Free (2.6% + 15¢)", "$780.00", "$112.50", "$0", <strong key="t" className="text-foreground">$892.50</strong>],
  ["Clover Growth plans (2.3% + 10¢)", "$690.00", "$75.00", "$84.95", <strong key="t" className="text-foreground">$849.95</strong>],
  ["PayPal in person (2.29% + 9¢)", "$687.00", "$67.50", "$0", <strong key="t" className="text-foreground">$754.50</strong>],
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

const CreditCardProcessingFeesSmallBusiness = () => {
  return (
    <InsightsArticleLayout
      title="Credit Card Processing Fees"
      description={DESCRIPTION}
      category={{ name: "Fees & Costs", slug: "fees" }}
      currentSlug={SLUG}
      publishedTime={PUBLISHED}
      modifiedTime={PUBLISHED}
      author={GROWTH_ARTICLE_AUTHOR}
      showArticleSchema={false}
      showInlineCTA={false}
      breadcrumbSchemaItems={[
        { name: "Home", url: "/" },
        { name: "Insights", url: "/insights" },
        { name: "Credit Card Processing Fees", url: PATH },
      ]}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema).replace(/</g, "\\u003c") }} />
      <FAQSchema faqs={faqs} />

      <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6">{HEADLINE}</h1>
      <div className="mb-8 text-sm text-muted-foreground italic">
        <div>Author: Madalsa Bhat - Growth Expert</div>
        <div>Published date: 02/12/2026</div>
      </div>

      {/* WebP on the page, JPEG as fallback. The cover is the largest element
          on load (LCP), so it is fetched first and not lazy-loaded. */}
      <picture>
        <source srcSet="/insights/credit-card-processing-fees-small-business-cover.webp" type="image/webp" />
        <img
          src="/insights/credit-card-processing-fees-small-business-cover.jpg"
          alt="Illustration of a ginger cat in sunglasses and a green hoodie holding a credit card beside a laptop, next to the title Credit Card Processing Fees for Small Business."
          width={1672}
          height={941}
          fetchPriority="high"
          className="w-full h-auto rounded-lg border border-border mb-8"
        />
      </picture>

      <div className="text-muted-foreground space-y-6">
        <p>
          US merchants paid a record $198.25 billion in card processing fees in 2025. That is the Nilson Report&apos;s count. Merchant groups call card fees their biggest cost after labor.
        </p>
        <p>
          Yet most small business owners can&apos;t say what they pay. They know a headline rate, like 2.9%. They don&apos;t know what sits underneath it, or who keeps it.
        </p>
        <p>
          This guide fixes that. You&apos;ll see what these fees really are and what is normal in 2026. You&apos;ll also learn the levers that actually lower your bill.
        </p>
        <p>
          <strong className={strong}>Quick answer:</strong> Most small businesses pay between 1.5% and 3.5% per card payment. In-person payments usually cost less than online or typed-in ones. Square, Stripe and PayPal charge about 2.3% to 3.5%, plus a fixed fee. Each fee is split between the card&apos;s bank, the network and your processor. Only the processor&apos;s part is truly negotiable.
        </p>

        <h2 className={h2}>Where every card fee actually goes</h2>
        <p>Every card payment you take is split three ways. Understanding this split is the key to lowering your costs.</p>
        <Figure
          name="split"
          width={1600}
          height={800}
          alt="Diagram showing the three parts of every card fee: interchange to the card's bank and network fees to Visa or Mastercard, both not negotiable, and the processor markup, which is negotiable."
        />

        <h3 className={h3}>1. Interchange: the biggest slice</h3>
        <p>
          Interchange goes to the bank that issued your customer&apos;s card. Visa and Mastercard set the rates, not your processor. It is usually the largest part of your fee.
        </p>
        <p>Interchange depends on three things:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong className={strong}>The card type.</strong> Rewards and premium cards cost you more than basic cards.</li>
          <li><strong className={strong}>How the card is taken.</strong> Tapped or dipped cards cost less than online or typed-in cards.</li>
          <li><strong className={strong}>Your business type.</strong> Supermarkets, for example, get lower rates than many retailers.</li>
        </ul>
        <p>
          The gap between cards is big. Take Mastercard&apos;s 2026 retail rates. A World Elite card costs 2.60% + 10¢. A Core Mastercard at the same store is 1.95% + 10¢. You pay more because your customer&apos;s card has better rewards.
        </p>
        <p>Across Visa and Mastercard, average credit interchange hit 2.36% in 2025. In 2010 it was 2.02%.</p>

        <h3 className={h3}>2. Network fees: the small slice</h3>
        <p>Visa and Mastercard also charge their own fees, often called assessments. These are small but unavoidable.</p>
        <p>
          For example, Visa&apos;s assessment is 0.14% on credit cards and 0.13% on debit. There are also small per-transaction network fees on top.
        </p>

        <h3 className={h3}>3. Processor markup: the slice you can negotiate</h3>
        <p>This is what your processor keeps for moving the payment. It is the only part of the fee that providers compete on.</p>
        <p>
          On a flat rate, the markup is hidden inside one number. On interchange-plus pricing, you see it as a separate line. That visibility is why interchange-plus matters.
        </p>

        <h2 className={h2}>How much are credit card processing fees in 2026?</h2>
        <p>Here are the published US rates for the most common flat-rate providers.</p>
        <Table head={["Provider", "In-person", "Online", "Typed in"]} rows={rateRows} />
        <p>
          Prices come from each provider&apos;s US pricing page, checked on 01/12/2026. Rates can change, so always confirm before you sign.
        </p>
        <p>
          Notice the pattern. Typed-in cards cost the most, because they carry the most fraud risk. Taking a card in person, or saving it securely, is cheaper.
        </p>

        <h3 className={h3}>Why &quot;average&quot; fees mislead you</h3>
        <p>
          You&apos;ll often read that small businesses pay 1.5% to 3.5%. That range is real, but it hides a lot. A coffee shop with mostly debit cards pays less. An online store selling to rewards cardholders pays more.
        </p>
        <p>
          Your true cost is your <strong className={strong}>effective rate</strong>. Add up every fee on your monthly statement. Then divide by your total card sales. Our{" "}
          <Link href="/insights/crisis/effective-rate-hidden-fees-credit-card-processing" className={link}>effective rate guide</Link> shows you how, step by step.
        </p>

        <h2 className={h2}>The three pricing models, explained</h2>
        <p>How your processor bills you matters as much as the rate itself.</p>

        <h3 className={h3}>Flat-rate pricing</h3>
        <p>You pay one rate on every card, like 2.6% + 15¢. Square, Stripe and PayPal work this way.</p>
        <p><strong className={strong}>Good for:</strong> new and small businesses that want simple, predictable bills.</p>
        <p>
          <strong className={strong}>The catch:</strong> a cheap debit card costs you the same as a premium rewards card. The processor keeps the difference on low-cost cards.
        </p>

        <h3 className={h3}>Interchange-plus pricing</h3>
        <p>You pay the real interchange and network fees at cost. The processor adds a fixed, visible markup on top.</p>
        <p><strong className={strong}>Good for:</strong> growing businesses, especially those with lots of debit cards or larger sales.</p>
        <p><strong className={strong}>The catch:</strong> your statement is longer and harder to read at first.</p>
        <p>
          Our guide to{" "}
          <Link href="/insights/pricing-models/interchange-plus-vs-blended-pricing" className={link}>interchange-plus vs blended pricing</Link> compares the two in detail.
        </p>

        <h3 className={h3}>Tiered pricing</h3>
        <p>
          The processor sorts each payment into tiers, often called qualified, mid-qualified and non-qualified. Each tier has its own rate.
        </p>
        <p>
          <strong className={strong}>The catch:</strong> the processor decides which payment lands in which tier. Many land in the expensive tiers. This model is the hardest to check, so be careful with it.
        </p>

        <h2 className={h2}>A real example: what $30,000 a month costs</h2>
        <p>
          Say you run a shop taking $30,000 a month in card sales. Your average sale is $40, so that is 750 payments. Every card is tapped or dipped in person.
        </p>
        <Table head={["Provider and plan", "Percentage fee", "Per-payment fee", "Plan fee", "Monthly total"]} rows={exampleRows} />
        <Figure
          name="30k"
          width={1600}
          height={700}
          alt="Bar chart of monthly fees on $30,000 in in-person card sales: Square Free $892.50, Clover Growth $849.95 including its plan, and PayPal $754.50."
        />
        <p>
          That is a gap of $138 a month between these three options. Over a year, it adds up to $1,656. And that is before any hidden fees.
        </p>
        <p>Small rate gaps turn into real money fast. A 0.3% difference on $30,000 is $90 every single month.</p>

        <h2 className={h2}>Hidden fees most small businesses miss</h2>
        <p>The rate is only part of your bill. Read your statement for these:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong className={strong}>Monthly or account fees.</strong> A fixed charge just to keep the account open.</li>
          <li><strong className={strong}>Monthly minimums.</strong> If your fees fall below a set amount, you pay the difference.</li>
          <li><strong className={strong}>PCI compliance or non-compliance fees.</strong> Charged for meeting, or missing, card security rules.</li>
          <li><strong className={strong}>Chargeback fees.</strong> Stripe charges $15 for each dispute. Responding manually costs another $15, refunded if you win.</li>
          <li><strong className={strong}>Early termination fees.</strong> A charge for leaving your contract early.</li>
          <li><strong className={strong}>Equipment leases.</strong> Terminals leased for years can cost far more than buying.</li>
          <li><strong className={strong}>Rate creep.</strong> Small increases added quietly over time, often buried in a notice.</li>
        </ul>
        <p>
          Our full list of{" "}
          <Link href="/insights/hidden-payment-processor-fees" className={link}>hidden payment processor fees</Link> goes deeper on each one.
        </p>
        <p>
          <strong className={strong}>Think you&apos;re overpaying?</strong> Send us your latest statement for a{" "}
          <Link href="/statement-review" className={link}>free hidden fee check</Link>. We&apos;ll show you what you really pay and where the money goes.
        </p>

        <h2 className={h2}>9 ways to lower your credit card processing fees</h2>
        <p>You can&apos;t change interchange. But you can change almost everything around it.</p>
        <ol className="list-decimal pl-6 space-y-2">
          <li><strong className={strong}>Know your effective rate.</strong> You can&apos;t fix a number you haven&apos;t measured.</li>
          <li><strong className={strong}>Ask for interchange-plus pricing.</strong> It shows the markup, so you can compare offers fairly.</li>
          <li><strong className={strong}>Negotiate the markup.</strong> It is the one part of your fee providers compete on.</li>
          <li><strong className={strong}>Ask about custom rates once you grow.</strong> Square, for example, offers custom rates above $250,000 a year in sales.</li>
          <li><strong className={strong}>Avoid typed-in payments.</strong> Tapping or dipping a card is cheaper and safer.</li>
          <li><strong className={strong}>Use address checks online.</strong> Fraud tools can help you qualify for better rates and avoid chargebacks.</li>
          <li><strong className={strong}>Cut chargebacks.</strong> Clear descriptions, fast shipping and easy refunds stop costly disputes.</li>
          <li><strong className={strong}>Pass B2B card data.</strong> Sending extra invoice data on business cards can lower interchange.</li>
          <li><strong className={strong}>Review your statement every quarter.</strong> Rate creep is easy to miss and expensive to ignore.</li>
        </ol>

        <h2 className={h2}>Can you pass card fees on to customers?</h2>
        <p>Often, yes, but there are strict rules. Adding a fee for paying by credit card is called surcharging.</p>
        <p>Here are Visa&apos;s main US rules:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>You may surcharge credit cards only, never debit or prepaid cards.</li>
          <li>The surcharge can&apos;t exceed your actual cost of acceptance or 3%, whichever is lower.</li>
          <li>You must clearly tell customers before they pay and list it on the receipt.</li>
        </ul>
        <p>
          State laws add another layer. Some states ban surcharging, and others limit or regulate it. Check your state&apos;s rules before you start.
        </p>
        <p>An alternative is a cash discount, where cash buyers pay a lower price. It has its own rules, so set it up with care.</p>

        <h2 className={h2}>What&apos;s changing for card fees in 2026 and 2027</h2>
        <p>Two big legal fights could change what you pay. Both are still moving.</p>

        <h3 className={h3}>The $38 billion Visa and Mastercard settlement</h3>
        <p>
          In June 2026, a federal judge gave preliminary approval to a $38 billion settlement. It covers about 12 million merchants. It would cut average credit interchange by about 0.1% for five years. It would also let merchants decline some premium card types.
        </p>
        <p>
          The judge heard final arguments on November 16, 2026. As of 01/12/2026, he had not ruled. Walmart and the National Retail Federation are among the objectors. If he rejects the deal, the case goes to trial in 2027.
        </p>
        <p>A 0.1% cut sounds small. On $30,000 a month, it is about $30.</p>

        <h3 className={h3}>The debit card fee cap</h3>
        <p>
          Since 2011, a federal rule has capped debit interchange at big banks. The cap is 21¢ plus 0.05% of the sale, plus 1¢ for fraud prevention.
        </p>
        <p>
          On October 26, 2026, a federal appeals court struck that rule down. The Federal Reserve must now rewrite it. Until that happens, keep an eye on your debit costs.
        </p>
        <p>Neither change touches your processor&apos;s markup. That part is still yours to negotiate.</p>

        <h2 className={h2}>How to choose the right setup for your business</h2>
        <p>Here is a simple way to decide:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong className={strong}>Just starting out?</strong> A flat rate is fine. Simplicity is worth a little extra.</li>
          <li><strong className={strong}>Mostly in person?</strong> Compare in-person rates and the fixed fee per payment.</li>
          <li><strong className={strong}>Lots of small sales?</strong> The fixed fee matters more than the percentage.</li>
          <li><strong className={strong}>Growing past $250,000 a year?</strong> Ask for interchange-plus pricing and a custom quote.</li>
          <li><strong className={strong}>Selling online?</strong> Compare online rates, chargeback fees and fraud tools together.</li>
        </ul>
        <p>
          Not sure which provider fits your volume?{" "}
          <Link href="/assessment" className={link}>Find my payment processor</Link> takes five quick questions. It matches you to providers that suit your business.
        </p>
        <p>
          Want a second opinion on your current rates?{" "}
          <Link href="/contact" className={link}>Write to us</Link> with your setup. Or{" "}
          {/* Same link and attributes as the navigation's "Book a call", so the
              site-wide listeners fire cta_click (cta_type "call") and open the booking panel. */}
          <a href={BOOKING_URL} data-cta="call" data-placement="end" target="_blank" rel="noopener noreferrer" className={link}>book a free call</a>{" "}
          and we&apos;ll go through your statement together.
        </p>

        <p>
          Ready to move? Here is how to{" "}
          <Link href="/switch-payment-provider" className={link}>switch payment processors</Link> without getting stuck.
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
          <em>Rates and legal updates checked on 01/12/2026.</em>
        </p>
      </div>
    </InsightsArticleLayout>
  );
};

export default CreditCardProcessingFeesSmallBusiness;
