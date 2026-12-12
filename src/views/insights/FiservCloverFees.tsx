'use client'
import { ReactNode } from 'react';
import Link from 'next/link';
import InsightsArticleLayout from "@/components/InsightsArticleLayout";
import FAQSchema from "@/components/FAQSchema";
import { GROWTH_ARTICLE_AUTHOR } from "@/components/ArticleByline";
import { BOOKING_URL } from "@/lib/booking";

// US guide to Clover pricing: devices, plans and card fees.
// Copy, schema and links follow the owner brief
// (clover-pricing-refresh-instructions.md). Prices checked on 25/11/2026.

const BASE_URL = "https://chosepayments.com";
const SLUG = "fiserv-clover-pricing-explained";
const PATH = `/insights/${SLUG}`;
const HEADLINE = "Clover Pricing in 2026: What Each Device, Plan and Fee Really Costs";
const DESCRIPTION =
  "Clover pricing for US businesses: Flex, Mini, Go and Station prices, monthly plan fees, what Clover charges per transaction, and the real monthly cost.";
const PUBLISHED = "2026-02-09";
const MODIFIED = "2026-11-25";
const IMG = "/insights/clover-pricing";

const faqs = [
  {
    question: "How much is a Clover Flex?",
    answer:
      "The Clover Flex costs $749 upfront on the Starter plan. You can also pay $40 a month for 36 months. Higher plans add a monthly software fee but lower your card fees.",
  },
  {
    question: "How much does Clover charge per transaction?",
    answer:
      "Clover charges 2.3% to 2.6% plus 10¢ for in-person card payments. The rate depends on your plan. Typed-in cards cost 3.5% plus 10¢.",
  },
  {
    question: "Does Clover charge a monthly fee?",
    answer:
      "Some plans have no monthly fee, like Clover Go Starter and Retail Basic. Other plans cost $29.95 to $129.85 a month. Kitchen Displays add $25 a month each.",
  },
  {
    question: "How much does Clover POS cost per month?",
    answer:
      "A small retail setup can cost $16 a month on a subscription. Full restaurant setups run $135 to $354 a month. Card processing fees are charged on top.",
  },
  {
    question: "Is it cheaper to buy or subscribe to Clover?",
    answer:
      "Buying upfront usually costs less over 36 months. Subscribing spreads the cost into one monthly payment. Compare both totals before you choose.",
  },
  {
    question: "Is Clover owned by Fiserv?",
    answer:
      "Yes. First Data bought Clover in 2012. Fiserv bought First Data in 2019, so Clover is now part of Fiserv.",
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
    `${BASE_URL}${IMG}-hardware.webp`,
    `${BASE_URL}${IMG}-buy-vs-subscribe.webp`,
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
  dateModified: MODIFIED,
  mainEntityOfPage: { "@type": "WebPage", "@id": `${BASE_URL}${PATH}` },
  keywords:
    "clover pricing, clover pos pricing, clover flex price, how much does clover charge, clover fees, clover monthly fee, clover transaction fee",
};

const sources = [
  ["Clover: Pricing by business type", "https://www.clover.com/pricing"],
  ["Clover: Retail pricing", "https://www.clover.com/pricing/retail"],
  ["Clover: Full-service restaurant pricing", "https://www.clover.com/pricing/restaurant"],
  ["Clover: Quick-service restaurant pricing", "https://www.clover.com/pricing/quick-service-restaurant"],
  ["Clover: Shop all devices", "https://www.clover.com/shop"],
  ["Clover: Clover Flex", "https://www.clover.com/flex"],
  ["Clover: Clover Go", "https://www.clover.com/go"],
  ["Square: US pricing", "https://squareup.com/us/en/pricing"],
  ["Square: Square Reader", "https://squareup.com/us/en/hardware/contactless-chip-reader"],
  ["Fiserv: Fiserv completes combination with First Data", "https://investors.fiserv.com/news-releases/news-release-details/fiserv-completes-combination-first-data-further-cementing"],
];

const hardwareRows: ReactNode[][] = [
  ["Clover Go", "$199", "Not listed", "Mobile and pop-up sellers"],
  ["Clover Compact", "$349", "$16", "Small countertops"],
  ["Clover Flex Pocket", "$699", "$35", "Payments on the move"],
  ["Clover Flex", "$749", "$40", "Tableside and on-the-go orders"],
  ["Clover Mini", "$849", "$45", "Countertop retail and cafes"],
  ["Clover Station Solo", "$1,799", "$174", "Busy restaurant counters"],
  ["Clover Station Duo", "$1,899", "$180", "Counters with a customer screen"],
  ["Kitchen Display (14 or 24 inch)", "$799 or $899", "Plus $25 a month per device", "Restaurant kitchens"],
];

const flexRows: ReactNode[][] = [
  ["Starter", "$40 for 36 months", "$749", "2.6% + 10¢"],
  ["Essentials", "$70 for 36 months", "$749 + $29.95 a month", "2.5% + 10¢"],
  ["Services Growth", "$125 for 36 months", "$749 + $84.95 a month", "2.3% + 10¢"],
];

const retailRows: ReactNode[][] = [
  ["Basic (Compact)", "$16 for 36 months", "$349", "2.6% + 10¢"],
  ["Standard (Station Duo)", "$180 for 36 months", "$1,899 + $84.95 a month", "2.3% + 10¢"],
  ["Advanced (Station Duo and Flex)", "$240 for 36 months", "$2,648 + $104.90 a month", "2.3% + 10¢"],
];

const restaurantRows: ReactNode[][] = [
  ["Starter (Station Solo)", "$179 for 36 months", "$1,799 + $89.95 a month", "2.3% + 10¢"],
  ["Standard", "$239 for 36 months", "$2,548 + $109.90 a month", "2.3% + 10¢"],
  ["Advanced", "$354 for 36 months", "$4,447 + $129.85 a month", "2.3% + 10¢"],
];

const quickServiceRows: ReactNode[][] = [
  ["Starter (Mini)", "$135 for 36 months", "$849 + $89.95 a month", "2.3% + 10¢"],
  ["Standard (Station Duo)", "$185 for 36 months", "$1,899 + $89.95 a month", "2.3% + 10¢"],
  ["Advanced", "$245 for 36 months", "$2,648 + $109.90 a month", "2.3% + 10¢"],
];

const feeRows: ReactNode[][] = [
  ["Tapped, dipped or swiped, Starter plans", "2.6% + 10¢"],
  ["Tapped, dipped or swiped, Essentials plans", "2.5% + 10¢"],
  ["Tapped, dipped or swiped, Growth plans", "2.3% + 10¢"],
  ["Card details typed in", "3.5% + 10¢"],
];

const squareRows: ReactNode[][] = [
  ["Cheapest card reader", "$199 (Clover Go)", "$59 (Square Reader)"],
  ["Countertop terminal", "$849 (Clover Mini)", "$299 (Square Terminal)"],
  ["Monthly software", "$0 to $129.85", "$0, $49 or $149"],
  ["In-person card fee", "2.3% to 2.6% + 10¢", "2.4% to 2.6% + 15¢"],
  ["Typed-in card fee", "3.5% + 10¢", "3.5% + 15¢"],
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
          {head.map((h, i) => <th key={i} className={th}>{h}</th>)}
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

const planHead = (first: string) => [first, "Monthly subscription", "Or buy upfront", "In-person card fee"];

const FiservCloverFees = () => {
  return (
    <InsightsArticleLayout
      title="Clover Pricing"
      description={DESCRIPTION}
      category={{ name: "Fees & Costs", slug: "fees" }}
      cluster="pricing"
      currentSlug={SLUG}
      publishedTime={PUBLISHED}
      modifiedTime={MODIFIED}
      author={GROWTH_ARTICLE_AUTHOR}
      showArticleSchema={false}
      showInlineCTA={false}
      breadcrumbSchemaItems={[
        { name: "Home", url: "/" },
        { name: "Insights", url: "/insights" },
        { name: "Clover Pricing", url: PATH },
      ]}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema).replace(/</g, "\\u003c") }} />
      <FAQSchema faqs={faqs} />

      <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6">{HEADLINE}</h1>
      <div className="mb-8 text-sm text-muted-foreground italic">
        <div>Author: Madalsa Bhat - Growth Expert</div>
        <div>Published date: 09/02/2026</div>
        <div>Updated date: 25/11/2026</div>
      </div>

      {/* WebP on the page, JPEG as fallback. The cover is the largest element
          on load (LCP), so it is fetched first and not lazy-loaded. */}
      <picture>
        <source srcSet={`${IMG}-cover.webp`} type="image/webp" />
        <img
          src={`${IMG}-cover.jpg`}
          alt="Illustration of a golden retriever in a green hoodie at a laptop, next to the title How Much Does Clover Cost? Devices, Plans and Fees Explained."
          width={1672}
          height={941}
          fetchPriority="high"
          className="w-full h-auto rounded-lg border border-border mb-8"
        />
      </picture>

      <div className="text-muted-foreground space-y-6">
        <p>
          Clover looks simple until you try to work out the real monthly cost. There is the device. There is a software plan. Then there is a fee on every card payment.
        </p>
        <p>
          This guide breaks down all three, using the prices on Clover&apos;s own US site. It covers every device, every plan and what Clover charges per transaction. It also shows what a typical business really pays each month.
        </p>
        <p>
          <strong className={strong}>Quick answer:</strong> Clover hardware starts at $199 for the Clover Go reader. The Clover Flex costs $749, or $40 a month for 36 months. Software plans run from $0 to $129.85 a month. In-person card fees are 2.3% to 2.6% plus 10¢. Typed-in cards cost 3.5% plus 10¢.
        </p>

        <h2 className={h2}>How Clover pricing works</h2>
        <p>Every Clover setup has three costs:</p>
        <ol className="list-decimal pl-6 space-y-2">
          <li><strong className={strong}>Hardware:</strong> the device you take payments on.</li>
          <li><strong className={strong}>Software plan:</strong> a monthly fee for features like inventory and reporting.</li>
          <li><strong className={strong}>Processing fees:</strong> a percentage plus 10¢ on every card payment.</li>
        </ol>
        <p>
          You can pay for hardware in two ways. You can buy it upfront and pay the software fee monthly. Or you can pay one monthly subscription price for 36 months.
        </p>
        <p>
          One thing most buyers miss: Clover says its listed prices are only available on Clover.com. If you get Clover through a bank or reseller, your prices can be different.
        </p>

        <h2 className={h2}>Clover hardware prices</h2>
        <p>These are the prices listed on Clover.com.</p>
        <Figure
          name="hardware"
          width={1600}
          height={820}
          alt="Bar chart of Clover hardware prices in 2026: Clover Go $199, Compact $349, Flex Pocket $699, Flex $749, Mini $849, Station Solo $1,799 and Station Duo $1,899, with monthly subscription options."
        />
        <Table head={["Device", "Buy upfront", "Or monthly for 36 months", "Best for"]} rows={hardwareRows} />

        <h3 className={h3}>How much is a Clover Flex?</h3>
        <p>
          The Clover Flex costs $749 upfront, or $40 a month for 36 months. That is on the Starter plan. The Flex is a handheld device with a built-in receipt printer. Clover lists an 8-hour battery life.
        </p>
        <p>Your Flex price changes with the software plan you pick:</p>
        <Table head={planHead("Flex plan")} rows={flexRows} />
        <p>A higher plan costs more each month. In return, you pay a lower fee on each card payment.</p>

        <h3 className={h3}>How much is a Clover Go?</h3>
        <p>
          Clover Go is a small card reader that pairs with your phone. It costs $199 on the Starter plan, with no monthly fee. Card fees are 2.6% plus 10¢.
        </p>
        <p>
          The Essentials plan adds $29.95 a month. It lowers the card fee to 2.5% plus 10¢. It also adds more detailed sales and tax reports.
        </p>

        <h2 className={h2}>Clover pricing by business type</h2>
        <p>Clover bundles devices and software into plans for each type of business. These are the main ones.</p>

        <h3 className={h3}>Retail</h3>
        <Table head={planHead("Retail plan")} rows={retailRows} />

        <h3 className={h3}>Full-service restaurants</h3>
        <Table head={planHead("Restaurant plan")} rows={restaurantRows} />

        <h3 className={h3}>Quick-service restaurants</h3>
        <Table head={planHead("Quick-service plan")} rows={quickServiceRows} />
        <p>Typed-in cards cost 3.5% plus 10¢ on every plan above.</p>

        <h2 className={h2}>How much does Clover charge per transaction?</h2>
        <p>Clover charges a percentage of each sale, plus 10¢. The rate depends on your plan and how the card is taken.</p>
        <Table head={["How the card is taken", "Clover fee"]} rows={feeRows} />
        <p>Here is what that means on a $50 sale:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>At 2.6% + 10¢, you pay $1.40.</li>
          <li>At 2.3% + 10¢, you pay $1.25.</li>
          <li>Typed in at 3.5% + 10¢, you pay $1.85.</li>
        </ul>
        <p>
          Clover also offers Rapid Deposit. It sends card money to you within minutes of a sale. Clover charges a 1.75% fee for it.
        </p>
        <p>
          These are flat rates, so every card type costs the same. Larger businesses often save with interchange-plus pricing instead. Our guide to{" "}
          <Link href="/insights/pricing-models/interchange-plus-vs-blended-pricing" className={link}>interchange-plus vs blended pricing</Link> explains the difference.
        </p>

        <h2 className={h2}>Does Clover charge a monthly fee?</h2>
        <p>It depends on your plan. Some plans have no monthly software fee. Others cost over $100 a month.</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong className={strong}>$0 a month:</strong> Clover Go Starter, Flex Starter and Retail Basic.</li>
          <li><strong className={strong}>$29.95 a month:</strong> Essentials plans on the Go and Flex.</li>
          <li><strong className={strong}>$84.95 a month:</strong> Retail Growth and Services Growth plans.</li>
          <li><strong className={strong}>$89.95 to $129.85 a month:</strong> restaurant plans.</li>
          <li><strong className={strong}>$25 a month per device:</strong> each Kitchen Display.</li>
        </ul>
        <p>On a subscription, Clover shows one monthly price for the bundle. Read the terms for what happens after 36 months.</p>

        <h2 className={h2}>What Clover really costs: a worked example</h2>
        <p>
          Say you run a shop on the Retail Standard plan. You take $20,000 a month in card sales. Your average sale is $40, so that is 500 payments.
        </p>
        <p><strong className={strong}>Monthly cost if you buy the hardware:</strong></p>
        <ul className="list-disc pl-6 space-y-2">
          <li>Software plan: $84.95</li>
          <li>Card fees: 2.3% of $20,000 is $460</li>
          <li>Per-payment fees: 500 × 10¢ is $50</li>
          <li><strong className={strong}>Total: $594.95 a month, plus $1,899 upfront</strong></li>
        </ul>
        <p>That is about 2.97% of your sales, before counting the hardware.</p>
        <p><strong className={strong}>Buy or subscribe? The 36-month cost:</strong></p>
        <ul className="list-disc pl-6 space-y-2">
          <li>Buy upfront: $1,899 plus 36 months at $84.95 is $4,957.20.</li>
          <li>Subscribe: 36 months at $180 is $6,480.</li>
        </ul>
        <Figure
          name="buy-vs-subscribe"
          width={1600}
          height={700}
          alt="Comparison of Clover Retail Standard over 36 months: buying upfront costs $4,957 including the software plan, while subscribing costs $6,480."
        />
        <p>Buying saves about $1,500 over three years in this example. Subscribing spreads the cost if you need to protect cash.</p>
        <p>
          Card fees are the biggest cost by far. At $20,000 a month, they add up to $6,120 a year. A small rate change matters more than the device price.
        </p>
        <p>
          Not sure Clover is the cheapest option for your volume?{" "}
          <Link href="/assessment" className={link}>Find my payment processor</Link> takes five quick questions. It matches you to providers that fit your business.
        </p>

        <h2 className={h2}>Clover vs Square pricing</h2>
        <p>Square is the most common alternative. Here is how the US pricing compares.</p>
        <Table head={["", "Clover", "Square"]} rows={squareRows} />
        <p>
          Square is cheaper to start. Clover&apos;s 10¢ fixed fee is lower than Square&apos;s 15¢. That gap matters if you take lots of small payments.
        </p>
        <p>Square says it has no long-term contracts. Clover&apos;s subscriptions run for 36 months.</p>

        <h2 className={h2}>Buying Clover through a bank or reseller</h2>
        <p>Clover is owned by Fiserv. First Data bought Clover in 2012. Fiserv then bought First Data in 2019.</p>
        <p>
          Clover sells directly online. Many banks and independent sales companies also sell it. They can set their own rates, fees and contract terms.
        </p>
        <p>That is where costs can creep up. Before you sign with a reseller, ask these questions:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>What is my rate, and is it flat or interchange-plus?</li>
          <li>Is the hardware bought, leased or rented?</li>
          <li>How long is the contract, and is there an early termination fee?</li>
          <li>Are there monthly, annual or PCI compliance fees?</li>
          <li>Who do I call for support, Clover or the reseller?</li>
        </ul>
        <p>
          Already on Clover through a reseller? Your statement shows what you really pay. Get a{" "}
          <Link href="/statement-review" className={link}>free hidden fee check</Link> to see if you are overpaying.
        </p>
        <p>
          Our{" "}
          <Link href="/insights/fiserv-payments-platform" className={link}>Fiserv payments platform guide</Link> covers Fiserv&apos;s wider offer.
        </p>

        <h2 className={h2}>Is Clover right for your business?</h2>
        <p>Clover fits best if you sell in person and want a full POS system. It suits these businesses well:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>Restaurants and cafes, from counter service to table service</li>
          <li>Retail shops that need inventory tools</li>
          <li>Salons, spas and other appointment businesses</li>
          <li>Businesses that take lots of small card payments</li>
        </ul>
        <p>Clover is usually a weaker fit for these:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong className={strong}>Online-only businesses.</strong> A payment processor built for ecommerce will fit better.</li>
          <li><strong className={strong}>Very early businesses.</strong> Square costs less to start.</li>
          <li>
            <strong className={strong}>High-risk businesses.</strong> You may need a{" "}
            <Link href="/insights/what-is-a-merchant-account" className={link}>dedicated merchant account</Link> instead.
          </li>
        </ul>
        <p>
          Compare more options in our guide to the{" "}
          <Link href="/insights/best-payment-processor-for-small-business" className={link}>best payment processor for small business</Link>.
        </p>
        <p>
          Choosing a POS ties you to its fees for years. If you want a second opinion,{" "}
          <Link href="/contact" className={link}>write to us</Link> with your setup. Or{" "}
          {/* Same link and attributes as the navigation's "Book a call", so the
              site-wide listeners fire cta_click (cta_type "call") and open the booking panel. */}
          <a href={BOOKING_URL} data-cta="call" data-placement="end" target="_blank" rel="noopener noreferrer" className={link}>book a free call</a>{" "}
          and we&apos;ll compare your options together.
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
          <em>Prices checked on Clover.com and Square.com on 25/11/2026.</em>
        </p>
      </div>
    </InsightsArticleLayout>
  );
};

export default FiservCloverFees;
