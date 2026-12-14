'use client'
import { ReactNode } from 'react';
import Link from 'next/link';
import InsightsArticleLayout from "@/components/InsightsArticleLayout";
import FAQSchema from "@/components/FAQSchema";
import { GROWTH_ARTICLE_AUTHOR } from "@/components/ArticleByline";
import { BOOKING_URL } from "@/lib/booking";

// US comparison of six high-risk merchant account providers.
// Copy, schema and links follow the owner brief
// (high-risk-merchant-account-providers-instructions.md).

const BASE_URL = "https://chosepayments.com";
const SLUG = "high-risk-merchant-account-providers";
const PATH = `/insights/${SLUG}`;
const HEADLINE = "High Risk Merchant Account Providers (2026): 6 Options Compared Honestly";
const DESCRIPTION =
  "Compare 6 US high risk merchant account providers: PaymentCloud, Durango, Easy Pay Direct, Soar, Corepay, Payment Nerds. Pricing, reserves and red flags.";
// Go-live date. Update here and in the byline if the page ships later.
const PUBLISHED = "2026-12-02";
const IMG = "/insights/high-risk-merchant-account-providers";

const faqs = [
  {
    question: "What is the best high risk merchant account provider?",
    answer:
      "There is no single best one. It depends on your industry, volume and history. The six providers in this guide all accept high-risk businesses.",
  },
  {
    question: "How much does a high risk merchant account cost?",
    answer:
      "Durango Merchant Services publishes a range of 1.95% to 4.95% per transaction. That comes with $0.15 to $0.25 per authorization. PaymentCloud says high-risk rates average 3.49% to 3.95%. Reserves of 5% to 10% are common.",
  },
  {
    question: "Can I get instant approval for a high risk merchant account?",
    answer:
      "Not with real underwriting. PaymentCloud says instant approval does not exist in high-risk processing. Most approvals take one to five business days once your documents are complete.",
  },
  {
    question: "What is a rolling reserve?",
    answer:
      "The bank holds a share of each day's sales for a set time. Durango says 5% to 10% held for 90 to 180 days is typical. The money is released on a schedule.",
  },
  {
    question: "Can I get a high risk merchant account with bad credit?",
    answer:
      "Sometimes. Providers review your business model, volume and history, not just your credit score. Some, like Easy Pay Direct, offer accounts for owners with bad credit.",
  },
  {
    question: "Are high risk merchant account providers banks?",
    answer:
      "Usually not. Most are ISOs or brokers that place you with an acquiring bank. Ask every provider which bank will hold your account.",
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
    `${BASE_URL}${IMG}-costs.webp`,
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
    "high risk merchant account providers, high risk merchant account provider, high risk merchant account providers in usa, best high risk merchant account providers 2025 2026, merchant account provider high risk, best high risk merchant account providers 2025",
};

const sources = [
  ["PaymentCloud: High-risk merchant account", "https://paymentcloudinc.com/high-risk/"],
  ["PaymentCloud: High-risk merchant account fees and rates", "https://paymentcloudinc.com/blog/high-risk-merchant-account-fees/"],
  ["PaymentCloud: How to open a high-risk merchant account", "https://paymentcloudinc.com/blog/how-to-get-a-merchant-account/"],
  ["Durango Merchant Services: High risk merchant account", "https://durangomerchantservices.com/high-risk-merchant-account/"],
  ["Durango Merchant Services: Nutraceutical merchant accounts", "https://durangomerchantservices.com/natural-supplement-and-nutraceutical-merchant-account/"],
  ["Easy Pay Direct: Merchant account industries", "https://www.easypaydirect.com/merchant-account-industries/"],
  ["Easy Pay Direct: Instant approval merchant account", "https://www.easypaydirect.com/merchant-accounts/instant-approval-merchant-account/"],
  ["Easy Pay Direct: Ecommerce merchant accounts", "https://www.easypaydirect.com/merchant-accounts/ecommerce-credit-card-processing/"],
  ["NerdWallet: Best high-risk merchant account providers", "https://www.nerdwallet.com/business/software/best/high-risk-payment-processors"],
  ["Merchant Maverick: Soar Payments review", "https://www.merchantmaverick.com/reviews/soar-payments-review"],
  ["Corepay: High risk merchant accounts", "https://corepay.net/articles/high-risk-merchant-accounts/"],
  ["Merchant Maverick: Corepay review", "https://www.merchantmaverick.com/reviews/corepay-review"],
  ["Merchant Maverick: Payment Nerds review", "https://www.merchantmaverick.com/reviews/paymentnerds-review"],
  ["Square: US pricing", "https://squareup.com/us/en/pricing"],
  ["Stripe: US pricing", "https://stripe.com/pricing"],
];

const costRows: ReactNode[][] = [
  ["Processing rate", "1.95% to 4.95%", "Durango Merchant Services"],
  ["Per-authorization fee", "$0.15 to $0.25", "Durango Merchant Services"],
  ["Typical high-risk rate", "3.49% to 3.95%, plus about $0.25", "PaymentCloud"],
  ["Chargeback fee", "$15 to $25", "Durango Merchant Services"],
  ["Rolling reserve", "5% to 10%, held 90 to 180 days", "Durango Merchant Services"],
];

const providerRows: ReactNode[][] = [
  ["PaymentCloud", "High-risk specialist", "Quote-based, no setup fees", "Broad high-risk, wants hand-holding"],
  ["Durango Merchant Services", "Registered ISO of Fifth Third Bank", "1.95% to 4.95% range", "Highest-risk and offshore needs"],
  ["Easy Pay Direct", "Dedicated accounts, many verticals", "Quote-based", "Subscriptions, CBD, kratom, gaming"],
  ["Soar Payments", "High-risk and regulated specialist", "Quote-based", "Regulated, mid-to-high risk"],
  ["Corepay", "Specialty and high-risk accounts", "Quote-based, no setup fees", "Wants interchange-plus pricing"],
  ["Payment Nerds", "Broker across low to high risk", "Publishes starting rates", "Wants flexible terms"],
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

const HighRiskMerchantAccountProviders = () => {
  return (
    <InsightsArticleLayout
      title="High Risk Merchant Account Providers"
      description={DESCRIPTION}
      category={{ name: "Provider Fit Guides", slug: "provider-fit" }}
      currentSlug={SLUG}
      publishedTime={PUBLISHED}
      modifiedTime={PUBLISHED}
      author={GROWTH_ARTICLE_AUTHOR}
      showArticleSchema={false}
      showInlineCTA={false}
      breadcrumbSchemaItems={[
        { name: "Home", url: "/" },
        { name: "Insights", url: "/insights" },
        { name: "High Risk Merchant Account Providers", url: PATH },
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
        <source srcSet={`${IMG}-cover.webp`} type="image/webp" />
        <img
          src={`${IMG}-cover.jpg`}
          alt="Illustration of a ginger cat detective in a green cap and coat looking at a credit card through a magnifying glass, next to the title High Risk Merchant Account Providers."
          width={1672}
          height={941}
          fetchPriority="high"
          className="w-full h-auto rounded-lg border border-border mb-8"
        />
      </picture>

      <div className="text-muted-foreground space-y-6">
        <p>
          Search for high risk merchant account providers and you&apos;ll notice something. Most of the results are written by providers. Each one ranks itself first.
        </p>
        <p>
          This guide is different. We match businesses with processors, so we compare them for a living. Below are six US providers that openly accept high-risk businesses. You&apos;ll see what each one says about pricing, approval and reserves. You&apos;ll also see where each fits, and where each doesn&apos;t.
        </p>
        <p>This is not a &quot;best of&quot; ranking. The right provider depends on your industry, volume and history.</p>
        <p>
          <strong className={strong}>Quick answer:</strong> We compare six US providers. They are PaymentCloud, Durango, Easy Pay Direct, Soar Payments, Corepay and Payment Nerds. Most quote pricing case by case. One provider publishes a range of 1.95% to 4.95%, plus a per-transaction fee. Rolling reserves of 5% to 10% are common. Approval usually takes one to five business days once your documents are complete.
        </p>

        <h2 className={h2}>Why you need a high-risk provider in the first place</h2>
        <p>
          Stripe, Square and PayPal sign you up in minutes. They check you properly later. For high-risk businesses, that later check brings frozen payouts and closed accounts.
        </p>
        <p>
          A high-risk merchant account works the other way round. A provider reviews your business first. Then it places you with a bank that accepts your risk. You agree on rates, reserves and limits before you take a single payment.
        </p>
        <p>Your business may count as high risk if you:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>Sell in a restricted category, like CBD, supplements, firearms, vape or adult content</li>
          <li>Run subscriptions, free trials or recurring billing</li>
          <li>Sell high-ticket items or take payments long before delivery, like travel</li>
          <li>Have a high chargeback rate or a past account closure</li>
          <li>Are new, with no processing history</li>
        </ul>
        <p>
          Our{" "}
          <Link href="/high-risk-ecommerce-payment-processing" className={link}>high-risk merchant account guide</Link> explains how underwriting, reserves and chargeback limits work.
        </p>

        <h2 className={h2}>What high-risk providers actually charge</h2>
        <p>Most high-risk providers don&apos;t publish fixed prices. A few share ranges, and those ranges tell you a lot.</p>
        <Figure
          name="costs"
          width={1600}
          height={880}
          alt="Four published high-risk cost ranges: processing rates of 1.95% to 4.95%, rolling reserves of 5% to 10% held 90 to 180 days, chargeback fees of $15 to $25, and approval in 1 to 5 days."
        />
        <Table head={["Cost", "Published range", "Who published it"]} rows={costRows} />
        <p>
          For comparison, Square&apos;s standard in-person rate is 2.6% + 15¢. Stripe&apos;s standard online rate is 2.9% + 30¢. So a high-risk account usually costs more per sale.
        </p>
        <p>
          The trade-off is stability. Paying 0.5% more is cheap compared with a frozen payout. A 180-day hold on your revenue can sink a growing business.
        </p>

        <h2 className={h2}>The 6 high-risk merchant account providers compared</h2>
        <p>
          Every detail below comes from the provider&apos;s own website or a named review site. Approval rates and claims are the providers&apos; own words, not ours.
        </p>
        <Table head={["Provider", "Type", "Published pricing", "Best fit"]} rows={providerRows} />

        <h3 className={h3}>1. PaymentCloud</h3>
        <p><strong className={strong}>Best for:</strong> high-risk businesses that want a guided, hands-on setup.</p>
        <p>
          PaymentCloud focuses on high-risk merchants. It says it has &quot;over a 98% approval rate&quot; with multiple acquiring bank options. Another of its pages mentions partnerships with over 10 banks.
        </p>
        <p>What it says it offers:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>No setup fees</li>
          <li>A dedicated, US-based account manager</li>
          <li>Chargeback and fraud prevention tools</li>
          <li>Industries from online pharmacy to travel, CBD and collectibles</li>
        </ul>
        <p>
          PaymentCloud&apos;s own guide says high-risk rates average 3.49% to 3.95% per transaction. It says approval takes 24 hours to five business days with complete documents. It states that &quot;instant approval&quot; does not exist in high-risk processing.
        </p>
        <p><strong className={strong}>Watch for:</strong> pricing is quote-based. Get every fee in writing before you sign.</p>

        <h3 className={h3}>2. Durango Merchant Services</h3>
        <p><strong className={strong}>Best for:</strong> the highest-risk businesses and those that need offshore options.</p>
        <p>
          Durango is based in Durango, Colorado, and has been running since 2004. It describes itself as a registered ISO of Fifth Third Bank. An ISO is a company that signs up merchants on behalf of a bank.
        </p>
        <p>Durango is unusually open about its numbers:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong className={strong}>Pricing:</strong> 1.95% to 4.95%, plus $0.15 to $0.25 per authorization</li>
          <li><strong className={strong}>Chargeback fees:</strong> $15 to $25</li>
          <li><strong className={strong}>Rolling reserve:</strong> 5% to 10% is typical, held 90 to 180 days</li>
          <li><strong className={strong}>Approval:</strong> most accounts take one to three business days, complex ones three to five</li>
        </ul>
        <p>It sets up domestic and offshore accounts in the US, Canada, Europe and Panama.</p>
        <p>
          <strong className={strong}>Watch for:</strong> some accounts carry minimums. For US nutraceutical accounts, Durango lists a $5,000 minimum processing amount.
        </p>

        <h3 className={h3}>3. Easy Pay Direct</h3>
        <p><strong className={strong}>Best for:</strong> subscription and continuity businesses, and verticals like CBD, kratom and gaming.</p>
        <p>
          Easy Pay Direct offers dedicated merchant accounts, not shared ones. It lists 16 high-risk industries on its site. These include adult, gaming, firearms, tobacco, vape, kratom, cannabis, CBD, nutraceuticals and MLM.
        </p>
        <p>What stands out:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong className={strong}>Dedicated merchant IDs.</strong> Your account is yours, not pooled with other sellers.</li>
          <li><strong className={strong}>Backup routing.</strong> It can spread payments across accounts. One bank issue won&apos;t stop your sales.</li>
          <li><strong className={strong}>Approval:</strong> one to four business days on clean files, by its own account.</li>
        </ul>
        <p>
          Easy Pay Direct also explains that &quot;instant approval&quot; usually means a payment facilitator. That means you are reviewed after you start selling.
        </p>
        <p><strong className={strong}>Watch for:</strong> higher-risk verticals take longer, because banks ask for more documents.</p>

        <h3 className={h3}>4. Soar Payments</h3>
        <p><strong className={strong}>Best for:</strong> regulated and mid-to-high-risk businesses that want a specialist.</p>
        <p>Soar Payments, also called SoarPay, is based in Texas. It focuses on high-risk and regulated industries.</p>
        <p>
          According to NerdWallet, Soar supports industries like CBD, credit repair, medical billing and telemedicine. NerdWallet also notes it does not support adult businesses, bitcoin, gambling or debt collection.
        </p>
        <p>
          <strong className={strong}>Watch for:</strong> pricing is quote-based. Merchant Maverick lists a $495 early termination fee. Ask about contract length before you sign.
        </p>

        <h3 className={h3}>5. Corepay</h3>
        <p><strong className={strong}>Best for:</strong> high-risk businesses that want interchange-plus pricing.</p>
        <p>
          Corepay offers dedicated merchant accounts for specialty and high-risk businesses. It says it has over two decades of high-risk experience.
        </p>
        <p>What it offers, per its site and Merchant Maverick:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>Interchange-plus, flat-rate and custom pricing</li>
          <li>No application or setup fees</li>
          <li>A dedicated account manager for every merchant</li>
        </ul>
        <p>Interchange-plus matters for high-risk merchants. It shows you the provider&apos;s markup, so you can compare offers fairly.</p>
        <p>
          <strong className={strong}>Watch for:</strong> contract terms vary by account and bank. Merchant Maverick rated Corepay&apos;s contract terms low. Read the termination clause closely.
        </p>

        <h3 className={h3}>6. Payment Nerds</h3>
        <p><strong className={strong}>Best for:</strong> businesses that want flexible terms across low, medium and high risk.</p>
        <p>
          Payment Nerds was founded by Shawn Silver, who also founded PaymentCloud. It is not a direct processor. It matches merchants with banks, processors and gateways based on their risk.
        </p>
        <p>Unlike most high-risk providers, Payment Nerds publishes starting rates. Merchant Maverick rated its contract terms highly.</p>
        <p>
          <strong className={strong}>Watch for:</strong> many fees still need a custom quote. Free terminal offers may come with a lease or service commitment.
        </p>

        <h2 className={h2}>Broker or direct? Know who you&apos;re dealing with</h2>
        <p>Most high-risk providers are not banks. They are ISOs or brokers that place you with an acquiring bank.</p>
        <p>
          That is not a bad thing. A good broker knows which bank accepts your industry. But it changes the questions you should ask:
        </p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong className={strong}>Which bank will hold my account?</strong> A provider that won&apos;t say is a red flag.</li>
          <li><strong className={strong}>Who sets my reserve?</strong> Often it is the bank, not the provider.</li>
          <li><strong className={strong}>Who do I call if funds are held?</strong> Get a named contact, not a general inbox.</li>
        </ul>
        <p>
          See{" "}
          <Link href="/insights/what-is-a-merchant-account" className={link}>what a merchant account is</Link> to learn how banks and brokers fit together.
        </p>

        <h2 className={h2}>How to choose a high-risk merchant account provider</h2>
        <p>
          Rates get the attention. Terms decide whether your account survives the first year. Ask every provider these questions, and get the answers in writing.
        </p>
        <ol className="list-decimal pl-6 space-y-2">
          <li><strong className={strong}>Do you accept my exact industry?</strong> Check their written list, not a sales promise.</li>
          <li><strong className={strong}>Which bank will hold my account?</strong></li>
          <li><strong className={strong}>What is my rate, and is it flat or interchange-plus?</strong></li>
          <li><strong className={strong}>What is the reserve, how long is it held, and when can it drop?</strong></li>
          <li><strong className={strong}>How long is the contract, and what does leaving cost?</strong></li>
          <li><strong className={strong}>What are my monthly, chargeback and annual fees?</strong></li>
          <li><strong className={strong}>What help do I get when a chargeback lands?</strong></li>
        </ol>
        <p>
          Not sure which providers will accept your business?{" "}
          <Link href="/assessment" className={link}>Find my payment processor</Link> takes five quick questions. It shows you the provider types that fit your risk profile.
        </p>

        <h2 className={h2}>Red flags to walk away from</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong className={strong}>&quot;Guaranteed approval.&quot;</strong> Real underwriting means a real chance of a no.</li>
          <li><strong className={strong}>&quot;Instant approval&quot; for a high-risk business.</strong> It usually means you&apos;ll be reviewed later.</li>
          <li><strong className={strong}>No named bank.</strong> You should know who holds your money.</li>
          <li><strong className={strong}>Vague reserve terms.</strong> Get the percentage, the hold period and the release schedule.</li>
          <li><strong className={strong}>Long contracts with big exit fees.</strong> Three years with a large fee is a trap.</li>
          <li><strong className={strong}>Pressure to sign today.</strong> Good providers give you time to read the contract.</li>
          <li><strong className={strong}>Leased terminals for years.</strong> Buying a terminal usually costs far less.</li>
        </ul>

        <h2 className={h2}>What you&apos;ll need to apply</h2>
        <p>High-risk underwriters ask for more than standard providers. Have these ready to speed things up:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>Business formation documents and your EIN</li>
          <li>Photo ID for every owner</li>
          <li>Your last three or more months of business bank statements</li>
          <li>Your last three or more months of processing statements, if you take cards</li>
          <li>Your website, with clear refund, shipping, privacy and terms pages</li>
          <li>Chargeback and refund history</li>
          <li>Product details, supplier invoices or licenses, where relevant</li>
        </ul>
        <p>
          If you&apos;ve been shut down before, say so up front. Easy Pay Direct even asks you to bring any closure notice or reserve letter. Hiding it usually leads to a decline later.
        </p>

        <h2 className={h2}>Declined by a high-risk provider too?</h2>
        <p>It happens, and it is not the end. Each bank has its own risk appetite. A decline from one is not a decline from all.</p>
        <p>Common fixes include:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong className={strong}>Clean up your website.</strong> Missing policies and bold health claims sink many applications.</li>
          <li><strong className={strong}>Lower your chargeback rate first.</strong> Even a few months of better numbers helps.</li>
          <li><strong className={strong}>Apply with the right provider.</strong> Some specialize in exactly your industry.</li>
          <li><strong className={strong}>Check you&apos;re not on the MATCH list.</strong> That list makes approval much harder.</li>
        </ul>
        <p>
          Declined, frozen or shut down? Talk to someone who has seen it before.{" "}
          <Link href="/contact" className={link}>Write to us</Link> with your situation. Or{" "}
          {/* Same link and attributes as the navigation's "Book a call", so the
              site-wide listeners fire cta_click (cta_type "call") and open the booking panel. */}
          <a href={BOOKING_URL} data-cta="call" data-placement="end" target="_blank" rel="noopener noreferrer" className={link}>book a free call</a>{" "}
          and we&apos;ll tell you honestly where you stand.
        </p>

        <p>
          Already with a provider and want to move? See how to{" "}
          <Link href="/switch-payment-provider" className={link}>switch payment processors</Link> safely.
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
          <em>Provider details checked on 01/12/2026. Providers change their terms, so confirm before you apply.</em>
        </p>
      </div>
    </InsightsArticleLayout>
  );
};

export default HighRiskMerchantAccountProviders;
