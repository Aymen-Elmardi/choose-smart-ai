'use client'
import { ReactNode } from 'react';
import Link from 'next/link';
import InsightsArticleLayout from "@/components/InsightsArticleLayout";
import FAQSchema from "@/components/FAQSchema";
import { GROWTH_ARTICLE_AUTHOR } from "@/components/ArticleByline";
import { BOOKING_URL } from "@/lib/booking";

// US guide to six Square alternatives.
// Copy, schema and links follow the owner brief
// (square-alternatives-instructions.md).

const BASE_URL = "https://chosepayments.com";
const SLUG = "square-alternatives";
const PATH = `/insights/${SLUG}`;
const HEADLINE = "Square Alternatives in 2026: 6 Options Compared on Real US Pricing";
const DESCRIPTION =
  "The best Square alternatives for US businesses in 2026: Clover, Stripe Terminal, Toast, Shopify POS, Helcim and PayPal, compared on real rates and fees.";
// Go-live date. Update here and in the byline if the page ships later.
const PUBLISHED = "2026-12-03";
const IMG = "/insights/square-alternatives";

const faqs = [
  {
    question: "What is the best alternative to Square?",
    answer:
      "It depends on your business. Toast suits restaurants, and Shopify POS suits stores that sell online. Helcim suits growing businesses that want lower costs. Clover suits businesses that want a full POS.",
  },
  {
    question: "What is cheaper than Square for card payments?",
    answer:
      "PayPal's published in-person rate is 2.29% + 9¢, against Square's 2.6% + 15¢. Helcim's interchange-plus pricing averages about 1.78% + 8¢ in person, by its own figures.",
  },
  {
    question: "Is Clover better than Square?",
    answer:
      "Clover has a lower fixed fee of 10¢ and lower rates on Growth plans. Square is cheaper to start, with a $59 reader and no monthly fee. Clover suits businesses that want bigger hardware.",
  },
  {
    question: "Does Square hold funds?",
    answer:
      "Yes, sometimes. Square can hold deposits during an account review, often after a sales jump. Square says reviews take two business days after you send the requested information.",
  },
  {
    question: "Can I negotiate rates with Square?",
    answer:
      "Square offers custom rates for businesses processing over $250,000 a year. Below that, its standard published rates apply.",
  },
  {
    question: "Which Square alternative has no monthly fee?",
    answer:
      "Helcim and PayPal have no monthly software fee for basic use. Clover and Toast also have $0 starter plans, with higher card rates.",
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
    `${BASE_URL}${IMG}-fee-per-sale.webp`,
    `${BASE_URL}${IMG}-20k.webp`,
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
    "square alternatives, alternatives to square, alternative to square, square alternative, square alternatives for small business",
};

const sources = [
  ["Square: US pricing", "https://squareup.com/us/en/pricing"],
  ["Square: Free POS software and custom rates", "https://squareup.com/us/en/the-bottom-line/operating-your-business/free-pos-software"],
  ["Square: Merchant services rates", "https://squareup.com/us/en/payments/merchant-services"],
  ["Square: Square vs Clover comparison", "https://squareup.com/us/en/compare/square-vs-clover"],
  ["Square Community: Funds being held", "https://community.squareup.com/t5/Your-Square-Account-Information/Funds-being-held/m-p/785339"],
  ["Clover: Retail pricing", "https://www.clover.com/pricing/retail"],
  ["Clover: Shop devices", "https://www.clover.com/shop"],
  ["Stripe: Terminal pricing", "https://stripe.com/terminal"],
  ["Toast: POS pricing", "https://pos.toasttab.com/pricing"],
  ["Toast: Starter Kit payment plans", "https://pos.toasttab.com/shop/starter-kit?bundle=ecom789"],
  ["Shopify: POS pricing", "https://www.shopify.com/pos/pricing"],
  ["Shopify: Plan pricing", "https://www.shopify.com/pricing?country=us"],
  ["Helcim: Cheapest credit card processors", "https://www.helcim.com/guides/processors-with-the-lowest-credit-card-processing-fees/"],
  ["Helcim: Helcim vs Stripe", "https://www.helcim.com/compare-alternatives/helcim-vs-stripe/"],
  ["PayPal: US business pricing", "https://www.paypal.com/us/business/fees"],
];

const squareRows: ReactNode[][] = [
  ["Free", "$0", "2.6% + 15¢"],
  ["Plus", "$49 per location", "2.5% + 15¢"],
  ["Premium", "$149 per location", "2.4% + 15¢"],
];

const glanceRows: ReactNode[][] = [
  ["Clover", "2.3% to 2.6% + 10¢", "$0 to $129.85", "Full POS on bigger hardware"],
  ["Stripe Terminal", "2.7% + 5¢", "No plan fee listed", "Online businesses adding in-person sales"],
  ["Toast", "2.49% or 2.99% + 15¢", "$0 or from $69", "Restaurants"],
  ["Shopify POS", "2.4% to 2.6% + 10¢", "From $39, plus $89 for POS Pro", "Stores that sell online too"],
  ["Helcim", "Interchange-plus, about 1.78% + 8¢ on average", "$0", "Growing businesses that want lower costs"],
  ["PayPal", "2.29% + 9¢", "$0", "Lowest published flat rate"],
];

const costRows: ReactNode[][] = [
  ["Square Free (2.6% + 15¢)", "$595.00", "$0", <strong className="text-foreground">$595.00</strong>],
  ["Clover Growth (2.3% + 10¢)", "$510.00", "$84.95", <strong className="text-foreground">$594.95</strong>],
  ["Stripe Terminal (2.7% + 5¢)", "$565.00", "$0", <strong className="text-foreground">$565.00</strong>],
  ["Shopify Basic (2.6% + 10¢)", "$570.00", "$39.00", <strong className="text-foreground">$609.00</strong>],
  ["Toast Point of Sale (2.49% + 15¢)", "$573.00", "$69.00", <strong className="text-foreground">$642.00</strong>],
  ["PayPal (2.29% + 9¢)", "$503.00", "$0", <strong className="text-foreground">$503.00</strong>],
  ["Helcim (about 1.78% + 8¢ average)", "About $396.00", "$0", <strong className="text-foreground">About $396.00</strong>],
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

const SquareAlternatives = () => {
  return (
    <InsightsArticleLayout
      title="Square Alternatives"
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
        { name: "Square Alternatives", url: PATH },
      ]}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema).replace(/</g, "\\u003c") }} />
      <FAQSchema faqs={faqs} />

      <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6">{HEADLINE}</h1>
      <div className="mb-8 text-sm text-muted-foreground italic">
        <div>Author: Madalsa Bhat - Growth Expert</div>
        <div>Published date: 03/12/2026</div>
      </div>

      {/* WebP on the page, JPEG as fallback. The cover is the largest element
          on load (LCP), so it is fetched first and not lazy-loaded. */}
      <picture>
        <source srcSet={`${IMG}-cover.webp`} type="image/webp" />
        <img
          src={`${IMG}-cover.jpg`}
          alt="Illustration of a ginger cat in sunglasses and a green hoodie at a laptop, next to the title Square Alternatives: A Complete Guide."
          width={1672}
          height={941}
          fetchPriority="high"
          className="w-full h-auto rounded-lg border border-border mb-8"
        />
      </picture>

      <div className="text-muted-foreground space-y-6">
        <p>
          Square is easy to start with. A $59 reader, no monthly fee and you&apos;re taking cards the same day. Square says more than 4 million merchants use its free POS software.
        </p>
        <p>
          But businesses outgrow Square. The flat rate starts to sting as sales grow. Some get caught by a surprise hold on their deposits. Others need features Square doesn&apos;t do well.
        </p>
        <p>
          If that sounds familiar, this guide is for you. We compare six Square alternatives using real US prices from each provider&apos;s site. You&apos;ll see who each one fits, and the catch with each.
        </p>
        <p>
          <strong className={strong}>Quick answer:</strong> Our six picks are Clover, Stripe Terminal, Toast, Shopify POS, Helcim and PayPal. Toast suits restaurants. Shopify POS suits stores that also sell online. Helcim suits growing businesses that want interchange-plus pricing. Clover suits businesses that want a full POS on bigger hardware. Stripe Terminal suits online businesses adding in-person sales. PayPal has the lowest published in-person flat rate.
        </p>

        <h2 className={h2}>Why businesses look for a Square alternative</h2>
        <p>Square works well for many sellers. These are the most common reasons people switch.</p>

        <h3 className={h3}>1. The flat rate gets expensive at scale</h3>
        <p>
          Square charges 2.6% + 15¢ for in-person payments on its Free plan. That is simple. But a cheap debit card costs you the same as a premium rewards card. As your sales grow, that gap adds up.
        </p>
        <p>Square does offer custom rates for businesses processing over $250,000 a year. Many sellers don&apos;t know to ask.</p>

        <h3 className={h3}>2. Surprise holds on deposits</h3>
        <p>
          Square, like other payment facilitators, reviews accounts after you start selling. Big jumps in volume or unusually large sales can trigger a review. During a review, Square can hold your deposits.
        </p>
        <p>
          Square&apos;s own seller forum is full of these stories. A Square moderator explained the process in one thread. Reviews take two business days after you submit the requested information.
        </p>
        <p>Two days sounds short. For a food truck before a big weekend event, it is a disaster.</p>

        <h3 className={h3}>3. Your business has specialist needs</h3>
        <p>
          Square covers a lot, but it is not always the deepest tool. Full-service restaurants, multi-location retailers and higher-risk businesses often need more.
        </p>

        <h3 className={h3}>4. You need typed-in or online payments</h3>
        <p>Square charges 3.5% + 15¢ for manually entered cards. If you take lots of phone orders, that adds up fast.</p>

        <h2 className={h2}>Square&apos;s current pricing, for comparison</h2>
        <Table head={["Square plan", "Monthly fee", "In-person rate"]} rows={squareRows} />
        <p>Typed-in cards cost 3.5% + 15¢. The Square Reader costs $59, and Square Terminal costs $299.</p>
        <p>
          Our{" "}
          <Link href="/insights/square-fees-explained" className={link}>Square fees guide</Link> breaks down every Square fee in detail.
        </p>

        <h2 className={h2}>The 6 best Square alternatives at a glance</h2>
        <Table head={["Alternative", "In-person rate", "Monthly software", "Best for"]} rows={glanceRows} />
        <p>All rates are US prices from each provider&apos;s site, checked on 01/12/2026.</p>
        <Figure
          name="fee-per-sale"
          width={1600}
          height={900}
          alt="Bar chart of the card fee on a $40 in-person sale: Helcim about $0.79, PayPal $1.01, Clover Growth $1.02, Stripe Terminal $1.13, Shopify Basic $1.14, Toast POS plan $1.15, Square Free $1.19 and Toast Starter Kit $1.35."
        />

        <h2 className={h2}>1. Clover</h2>
        <p><strong className={strong}>Best for:</strong> businesses that want a full POS system on dedicated hardware.</p>
        <p>Clover is owned by Fiserv. Its devices range from the $199 Clover Go reader to full Station setups.</p>
        <p><strong className={strong}>Pricing:</strong></p>
        <ul className="list-disc pl-6 space-y-2">
          <li>In-person cards cost 2.3% to 2.6% + 10¢, depending on your plan.</li>
          <li>Typed-in cards cost 3.5% + 10¢.</li>
          <li>Software plans run from $0 to $129.85 a month.</li>
          <li>The Clover Flex costs $749, or $40 a month for 36 months.</li>
        </ul>
        <p>
          <strong className={strong}>Why switch from Square:</strong> Clover&apos;s fixed fee is 10¢, against Square&apos;s 15¢. On a Growth plan, the percentage is also lower. That helps businesses with lots of small sales.
        </p>
        <p>
          <strong className={strong}>The catch:</strong> hardware costs more than Square&apos;s. Many businesses get Clover through a bank or reseller. Their prices can differ from Clover.com.
        </p>
        <p>
          Read our full{" "}
          <Link href="/insights/fiserv-clover-pricing-explained" className={link}>Clover pricing breakdown</Link> for every device and plan.
        </p>

        <h2 className={h2}>2. Stripe Terminal</h2>
        <p><strong className={strong}>Best for:</strong> online businesses that want to add in-person sales on the same account.</p>
        <p>
          Stripe Terminal brings Stripe&apos;s online payments into the physical world. Your online and in-person sales sit in one dashboard.
        </p>
        <p><strong className={strong}>Pricing:</strong></p>
        <ul className="list-disc pl-6 space-y-2">
          <li>In-person cards cost 2.7% + 5¢.</li>
          <li>International cards add 1.5%.</li>
          <li>Tap to Pay on a phone adds 10¢ per authorization.</li>
          <li>The Stripe Reader M2 costs $59, and the S700 costs $299.</li>
        </ul>
        <p>
          <strong className={strong}>Why switch from Square:</strong> the 5¢ fixed fee is the lowest here. It suits businesses with many small payments. It also suits brands already selling online with Stripe.
        </p>
        <p>
          <strong className={strong}>The catch:</strong> Stripe Terminal is built for developers. You&apos;ll need a POS app that works with Stripe, or someone to build one.
        </p>
        <p>
          See{" "}
          <Link href="/insights/what-does-stripe-charge-us-businesses" className={link}>what Stripe charges US businesses</Link> for its online fees too.
        </p>

        <h2 className={h2}>3. Toast</h2>
        <p><strong className={strong}>Best for:</strong> restaurants, from cafes to full-service dining.</p>
        <p>Toast is built for restaurants first. It handles tables, kitchen tickets, online ordering and tips.</p>
        <p><strong className={strong}>Pricing:</strong></p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong className={strong}>Starter Kit:</strong> $0 upfront and $0 a month. Toast charges 2.99% + 15¢ per payment instead.</li>
          <li><strong className={strong}>Point of Sale plan:</strong> from $69 a month, with a lower 2.49% + 15¢ rate.</li>
          <li>Larger setups get custom pricing.</li>
        </ul>
        <p>
          <strong className={strong}>Why switch from Square:</strong> Toast goes deeper on restaurant operations. Kitchen display, menu changes and online ordering live in one system.
        </p>
        <p>
          <strong className={strong}>The catch:</strong> the $0 Starter Kit costs you through a higher rate. At 2.99% + 15¢, it is one of the higher rates in this list.
        </p>

        <h2 className={h2}>4. Shopify POS</h2>
        <p><strong className={strong}>Best for:</strong> retailers that sell online and in store.</p>
        <p>Already on Shopify online? Its POS keeps stock, customers and orders in sync.</p>
        <p><strong className={strong}>Pricing:</strong></p>
        <ul className="list-disc pl-6 space-y-2">
          <li>In-person cards cost 2.6% + 10¢ on Basic and 2.5% + 10¢ on Grow.</li>
          <li>On Advanced, they cost 2.4% + 10¢.</li>
          <li>The Basic plan costs $39 a month, or $29 a month billed yearly.</li>
          <li>POS Pro adds $89 a month per location for advanced store features.</li>
          <li>Card readers start at $49.</li>
        </ul>
        <p>
          <strong className={strong}>Why switch from Square:</strong> one system for your website and your shop. Inventory updates everywhere at once.
        </p>
        <p>
          <strong className={strong}>The catch:</strong> you pay for a Shopify plan even if you only sell in person. POS Pro adds real cost for each location.
        </p>

        <h2 className={h2}>5. Helcim</h2>
        <p><strong className={strong}>Best for:</strong> growing businesses that want to stop overpaying on flat rates.</p>
        <p>
          Helcim uses interchange-plus pricing. You pay the real card network cost plus Helcim&apos;s margin, shown separately.
        </p>
        <p><strong className={strong}>Pricing:</strong></p>
        <ul className="list-disc pl-6 space-y-2">
          <li>Helcim says its US in-person pricing averages about 1.78% + 8¢.</li>
          <li>Its margin drops automatically as your volume grows.</li>
          <li>It says it charges no monthly, setup, PCI or cancellation fees.</li>
          <li>There is no contract.</li>
        </ul>
        <p>
          <strong className={strong}>Why switch from Square:</strong> you stop paying a flat premium on cheap cards. Businesses with lots of debit cards often save the most.
        </p>
        <p>
          <strong className={strong}>The catch:</strong> your rate changes card by card. Your statement is more detailed than Square&apos;s. The 1.78% figure is Helcim&apos;s own average. Your rate depends on your card mix.
        </p>
        <p>
          Our guide to{" "}
          <Link href="/insights/pricing-models/interchange-plus-vs-blended-pricing" className={link}>interchange-plus vs blended pricing</Link> explains how this model works.
        </p>

        <h2 className={h2}>6. PayPal</h2>
        <p><strong className={strong}>Best for:</strong> small sellers who want the lowest published flat rate in person.</p>
        <p>PayPal is better known online, but it also takes in-person card payments.</p>
        <p><strong className={strong}>Pricing:</strong></p>
        <ul className="list-disc pl-6 space-y-2">
          <li>In-person cards cost 2.29% + 9¢.</li>
          <li>Typed-in cards cost 3.49% + 9¢.</li>
          <li>Online card payments cost 2.99% + 49¢.</li>
          <li>PayPal and Venmo buttons online cost 3.49% + 49¢.</li>
        </ul>
        <p>
          <strong className={strong}>Why switch from Square:</strong> the in-person rate is lower than Square&apos;s on both parts. That is rare for a flat-rate provider.
        </p>
        <p>
          <strong className={strong}>The catch:</strong> online, PayPal&apos;s 49¢ fixed fee is high on small orders. PayPal can also hold payments. Our guide to{" "}
          <Link href="/insights/paypal-money-on-hold" className={link}>PayPal money on hold</Link> explains when and why.
        </p>

        <h2 className={h2}>What $20,000 a month really costs on each</h2>
        <p>Say you take $20,000 a month in person. Your average sale is $40, so that is 500 payments.</p>
        <Table head={["Provider and plan", "Card fees", "Monthly software", "Total per month"]} rows={costRows} />
        <Figure
          name="20k"
          width={1600}
          height={960}
          alt="Bar chart of monthly costs on $20,000 in in-person sales, from about $396 with Helcim to $642 with Toast's Point of Sale plan, with Square Free at $595."
        />
        <p>
          Helcim&apos;s figure uses its own published average, so treat it as an estimate. Stripe Terminal also needs a compatible POS app, which may cost extra. Your real cost depends on your mix of cards. Shopify&apos;s total excludes POS Pro, which adds $89 a month per location.
        </p>
        <p>
          The takeaway: at $20,000 a month, the gap between options is about $246 a month. That is nearly $3,000 a year from one decision.
        </p>

        <h2 className={h2}>How to choose the right Square alternative</h2>
        <p>Start with what you sell and how you sell it.</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong className={strong}>Restaurant?</strong> Look at Toast and Clover first.</li>
          <li><strong className={strong}>Selling online and in store?</strong> Look at Shopify POS or Stripe Terminal.</li>
          <li><strong className={strong}>Taking lots of small payments?</strong> Look for a low fixed fee, like Stripe&apos;s 5¢ or Clover&apos;s 10¢.</li>
          <li><strong className={strong}>Growing past $250,000 a year?</strong> Ask for interchange-plus or a custom quote. That includes asking Square.</li>
          <li>
            <strong className={strong}>High-risk business?</strong> None of these may suit you. Read our{" "}
            <Link href="/high-risk-ecommerce-payment-processing" className={link}>high-risk merchant account guide</Link> instead.
          </li>
        </ul>
        <p>
          Not sure which fits?{" "}
          <Link href="/assessment" className={link}>Find my payment processor</Link> takes five quick questions. It matches you to the providers that suit your business.
        </p>

        <h2 className={h2}>How to switch from Square without losing sales</h2>
        <p>Switching sounds scary, but it doesn&apos;t have to be.</p>
        <ol className="list-decimal pl-6 space-y-2">
          <li><strong className={strong}>Open the new account first.</strong> Get approved before you touch Square.</li>
          <li><strong className={strong}>Export your data.</strong> Download customers, items and sales history from Square.</li>
          <li><strong className={strong}>Order and test new hardware.</strong> Run a few small test payments before go-live.</li>
          <li><strong className={strong}>Run both for a week.</strong> Keep Square live until the new setup works smoothly.</li>
          <li><strong className={strong}>Watch your first payouts.</strong> New accounts can have short holds while history builds.</li>
          <li><strong className={strong}>Close Square last.</strong> Only close it once refunds and disputes have cleared.</li>
        </ol>
        <p>
          Want help picking, or a second opinion on a quote?{" "}
          <Link href="/contact" className={link}>Write to us</Link> with your setup. Or{" "}
          {/* Same link and attributes as the navigation's "Book a call", so the
              site-wide listeners fire cta_click (cta_type "call") and open the booking panel. */}
          <a href={BOOKING_URL} data-cta="call" data-placement="end" target="_blank" rel="noopener noreferrer" className={link}>book a free call</a>{" "}
          and we&apos;ll compare your options together.
        </p>

        <p>
          Leaving any provider, not just Square? Read our full guide to{" "}
          <Link href="/switch-payment-provider" className={link}>switching payment processors</Link>.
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
          <em>Prices checked on each provider&apos;s US site on 01/12/2026.</em>
        </p>
      </div>
    </InsightsArticleLayout>
  );
};

export default SquareAlternatives;
