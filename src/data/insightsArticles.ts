// Insights article data - extracted from Insights.tsx for reusability
// Used by the Insights page, sitemap generation, and search

export type InsightCategory = "all" | "risk" | "guides" | "compliance" | "explainer" | "providers" | "crisis" | "pricing" | "fees" | "provider-fit" | "ecommerce";

export interface Insight {
  title: string;
  slug: string;
  description: string;
  category: InsightCategory;
  readTime: string;
  /** If true, the article uses /insights/crisis/ or /insights/pricing-models/ URL structure */
  isSubfolder?: boolean;
  /** If true, the article is country-neutral and appears on the /us/insights hub. */
  global?: boolean;
  /**
   * Exact URL path, for an article whose URL does not follow its category's
   * pattern (e.g. a provider-fit guide published under /insights/).
   */
  path?: string;
}

/**
 * Featured insights by category - shown prominently on the Insights page
 */
export const featuredInsights: Record<InsightCategory, Insight> = {
  all: {
    title: "Sudden Growth Can Trigger Account Reviews: How to Handle It",
    slug: "why-accounts-get-flagged-after-growth",
    description: "Rapid growth is one of the most common reasons payment accounts are reviewed.",
    category: "risk",
    readTime: "5 min read"
  },
  crisis: {
    title: "Stripe Account Frozen? The 5 Hidden Reasons Why & How to Prevent the Next Freeze",
    slug: "crisis/stripe-account-frozen",
    global: true,
    description: "Funds frozen? Learn the 5 hidden triggers that cause account freezes, immediate recovery steps, and how to find a stable long-term provider.",
    category: "crisis",
    readTime: "8 min read",
    isSubfolder: true
  },
  pricing: {
    title: "Interchange++ Pricing Explained (And Why Most Businesses Never Qualify)",
    slug: "pricing-models/interchange-plus-plus",
    description: "The expert guide to Interchange++ pricing: what it really is, why it's an underwriting outcome not a menu option, and how to know if you actually qualify.",
    category: "pricing",
    readTime: "8 min read",
    isSubfolder: true
  },
  risk: {
    title: "Stripe Account Frozen? 5 Hidden Reasons Why & How to Prevent the Next Freeze",
    slug: "stripe-account-frozen-guide",
    description: "Funds held by Stripe? Learn the 5 hidden risk triggers that cause freezes and how to find a stable provider.",
    category: "risk",
    readTime: "8 min read"
  },
  guides: {
    title: "Chargebacks: Why They Happen, How Much They Really Cost, and How Merchants Can Avoid Them",
    slug: "chargebacks-what-they-are-and-how-to-avoid-them",
    description: "Chargebacks cost merchants billions every year and put payment accounts at risk. Learn why they happen and how to reduce them.",
    category: "guides",
    readTime: "8 min read"
  },
  compliance: {
    title: "What is proof of business activity? What payment processors accept and why they ask",
    slug: "proof-of-business-activity",
    description: "What counts as valid proof of business activity, why payment processors require it, and how to prepare it fast.",
    category: "compliance",
    readTime: "8 min read"
  },
  explainer: {
    title: "The Only Payment Method With a 100% Success Rate (On Part of Your Transactions)",
    slug: "wallet-payments-guaranteed-success",
    global: true,
    description: "Wallet payments are the only method that can reach a 100% success rate. Learn why wallet spend never fails and when wallets make sense for your business.",
    category: "explainer",
    readTime: "7 min read"
  },
  providers: {
    title: "Adyen: The Single Platform That Rewrote the Enterprise Payments Playbook",
    slug: "adyen-enterprise-payments-platform",
    description: "How Adyen's unified approach to acquiring, gateway, and risk management is transforming global commerce for the world's largest brands.",
    category: "providers",
    readTime: "10 min read"
  },
  fees: {
    title: "Stripe Fees Explained Clearly: What UK Businesses Actually Pay",
    slug: "stripe-fees-explained",
    description: "A complete breakdown of Stripe's pricing for UK businesses. Understand card processing fees, Connect costs, payout charges, and hidden fees that affect your real payment costs.",
    category: "fees",
    readTime: "7 min read"
  },
  "provider-fit": {
    title: "High-Risk Ecommerce Payment Processing: How Merchant Accounts, Reserves and Approval Work",
    slug: "high-risk-ecommerce-payment-processing",
    description: "What makes ecommerce high risk, 2026 Visa chargeback thresholds, reserves and costs, how underwriting works, and how to get approved and stay stable.",
    category: "provider-fit",
    readTime: "14 min read"
  },
  ecommerce: {
    title: "Beyond the 1%: Navigating Chargeback Thresholds With High Risk Payment Processors",
    slug: "ecommerce/chargeback-thresholds-high-risk-processors",
    global: true,
    description: "Learn how chargeback thresholds work, why standard processors reject high dispute businesses, and how to find a payment provider that supports your risk profile.",
    category: "ecommerce",
    readTime: "11 min read",
    isSubfolder: true
  }
};

/**
 * Filter tabs for the Insights page
 */
export const filterTabs: { label: string; value: InsightCategory }[] = [
  { label: "All", value: "all" },
  { label: "Crisis Intervention", value: "crisis" },
  { label: "Pricing Models", value: "pricing" },
  { label: "Fees & Costs", value: "fees" },
  { label: "Provider Deep Dives", value: "providers" },
  { label: "Risk & Freezes", value: "risk" },
  { label: "Guides", value: "guides" },
  { label: "Compliance", value: "compliance" },
  { label: "Explainers", value: "explainer" },
  { label: "Provider Fit Guides", value: "provider-fit" },
  { label: "E-commerce", value: "ecommerce" }
];

/**
 * Category labels for display
 */
export const categoryLabels: Record<InsightCategory, string> = {
  all: "All",
  crisis: "Crisis Intervention",
  pricing: "Pricing Models",
  fees: "Fees & Costs",
  risk: "Risk Alert",
  guides: "Guide",
  compliance: "Compliance",
  explainer: "Explainer",
  providers: "Provider Deep Dive",
  "provider-fit": "Provider Fit Guide",
  ecommerce: "E-commerce"
};

/**
 * All insights articles - the complete content library
 */
export const allInsights: Insight[] = [
  // Fees & Costs articles
  {
    title: "Credit Card Processing Fees for Small Business: What You Really Pay in 2026",
    slug: "credit-card-processing-fees-small-business",
    description: "What card fees really cost a small business in 2026, and 9 ways to pay less.",
    category: "fees",
    readTime: "9 min read",
    path: "/insights/credit-card-processing-fees-small-business"
  },
  {
    title: "What Does Stripe Charge US Businesses? Every Fee, Explained (2026)",
    slug: "what-does-stripe-charge-us-businesses",
    description: "Stripe charges US businesses 2.9% + 30¢ per online card payment. See every other fee, what you really pay by order size, and what users say about Stripe.",
    category: "fees",
    readTime: "9 min read"
  },
  {
    title: "Stripe Fees Explained Clearly: What UK Businesses Actually Pay",
    slug: "stripe-fees-explained",
    description: "A complete breakdown of Stripe's pricing for UK businesses. Understand card processing fees, Connect costs, payout charges, and hidden fees that affect your real payment costs.",
    category: "fees",
    readTime: "7 min read"
  },
  {
    title: "Checkout.com Fees Explained: What Businesses Actually Pay in 2026",
    slug: "checkout-com-fees-explained",
    description: "A clear breakdown of Checkout.com's negotiated interchange-plus-plus pricing, indicative rates by volume, how it compares to Stripe and Adyen, and when this enterprise platform makes financial sense.",
    category: "fees",
    readTime: "8 min read"
  },
  {
    title: "Clover Pricing in 2026: What Each Device, Plan and Fee Really Costs",
    slug: "fiserv-clover-pricing-explained",
    description: "What every Clover device, plan and card fee costs in 2026, with a real monthly example.",
    category: "fees",
    readTime: "9 min read"
  },
  {
    title: "Adyen Pricing Explained: How Fees Really Work and When Adyen Is Worth It",
    slug: "adyen-pricing-explained",
    description: "A clear breakdown of Adyen's interchange plus pricing model, how fees are structured, what affects your rate, and when Adyen pricing makes sense compared to Stripe and other providers.",
    category: "fees",
    readTime: "9 min read"
  },
  {
    title: "6 Best Stripe Alternatives in 2026: Pricing, Fees and Comparison",
    slug: "stripe-alternatives",
    description: "Helcim, Square, Braintree, Stax, Adyen and Checkout.com compared with Stripe on real fees, worked cost examples at three volumes, account risk and who each one fits.",
    category: "fees",
    readTime: "9 min read"
  },
  {
    title: "Square Fees Explained (2026): What You Actually Pay",
    slug: "square-fees-explained",
    description: "Square Free, Plus and Premium rates for 2026, what a single sale really costs, worked examples by business size, and when Square stops being cheap.",
    category: "fees",
    readTime: "9 min read"
  },
  {
    title: "Square Alternatives in 2026: 6 Options Compared on Real US Pricing",
    slug: "square-alternatives",
    description: "Six Square alternatives compared on real US rates, fees and who each fits.",
    category: "fees",
    readTime: "9 min read",
    path: "/insights/square-alternatives"
  },
  {
    title: "PayPal Pricing Explained and How It Compares to Adyen for UK Businesses",
    slug: "paypal-fees-explained",
    description: "A clear breakdown of PayPal's blended pricing model for UK businesses, how fees compare to Adyen's interchange-plus model, and when each provider makes financial sense.",
    category: "fees",
    readTime: "8 min read"
  },
  // Pricing Models articles
  {
    title: "Interchange++ Pricing Explained (And Why Most Businesses Never Qualify)",
    slug: "pricing-models/interchange-plus-plus",
    description: "The expert guide to Interchange++ pricing: what it really is, why it's an underwriting outcome not a menu option, and how to know if you actually qualify.",
    category: "pricing",
    readTime: "8 min read",
    isSubfolder: true
  },
  {
    title: "Interchange Plus vs. Blended Pricing: Which Saves You More?",
    slug: "pricing-models/interchange-plus-vs-blended-pricing",
    description: "Compare interchange plus and blended credit card processing pricing with real 2026 rate data. See which model cuts costs for your business and when to switch.",
    category: "pricing",
    readTime: "8 min read",
    isSubfolder: true
  },
  // Crisis Intervention articles
  {
    title: "Stripe Account Frozen? The 5 Hidden Reasons Why & How to Prevent the Next Freeze",
    slug: "crisis/stripe-account-frozen",
    global: true,
    description: "Funds frozen? Learn the 5 hidden triggers that cause account freezes, immediate recovery steps, and how to find a stable long-term provider.",
    category: "crisis",
    readTime: "8 min read",
    isSubfolder: true
  },
  {
    title: "Rejected by Stripe or Square? High-Risk Account Guide",
    slug: "crisis/rejected-by-stripe-or-square-high-risk-merchant-account",
    global: true,
    description: "Stripe or Square rejected your business? Learn why, what high-risk means, and how to get approved with a high-risk merchant account provider.",
    category: "crisis",
    readTime: "8 min read",
    isSubfolder: true
  },
  {
    title: "Effective rate explained: hidden credit card processing fees",
    slug: "crisis/effective-rate-hidden-fees-credit-card-processing",
    description: "Your headline rate isn't your real cost. Learn how to calculate your effective rate, the 5 fees processors hide, and how to cut your true cost.",
    category: "crisis",
    readTime: "8 min read",
    isSubfolder: true
  },
  {
    title: "Funds on hold: what it means and how rolling reserves work",
    slug: "crisis/funds-on-hold-rolling-reserve-payment-processor",
    global: true,
    description: "Payment processor holding your funds? Learn the difference between a hold, freeze, and rolling reserve, how long each lasts, and how to get paid faster.",
    category: "crisis",
    readTime: "8 min read",
    isSubfolder: true
  },
  {
    title: "PayPal Money on Hold? Why It Happens and How to Get It Released",
    slug: "paypal-money-on-hold",
    description: "Why PayPal holds your money, how long it can last, and how to get it released.",
    category: "crisis",
    readTime: "8 min read",
    path: "/insights/paypal-money-on-hold"
  },
  // Compliance articles
  {
    title: "What is proof of business activity? What payment processors accept and why they ask",
    slug: "proof-of-business-activity",
    description: "What counts as valid proof of business activity, why payment processors require it, and how to prepare it fast.",
    category: "compliance",
    readTime: "8 min read"
  },
  {
    title: "Why a sales increase triggers a document request from your payment processor",
    slug: "sales-increase",
    description: "The real triggers behind a document request after your sales grow, what to submit, and how to avoid a payout hold.",
    category: "compliance",
    readTime: "8 min read"
  },
  {
    title: "Marketplace Seller Verification: What Providers Require",
    slug: "marketplace-seller-info",
    description: "Marketplaces face KYB/KYC checks payment providers rarely explain clearly. See exactly what seller documents are required and how to avoid payout delays.",
    category: "compliance",
    readTime: "8 min read"
  },
  {
    title: "The Marketplace Founder's Guide to Payment Processing",
    slug: "marketplace-payments-guide",
    description: "What payment providers don't tell marketplace founders about split payments, seller verification, chargeback risk, and how to secure the right payment partnership.",
    category: "guides",
    readTime: "12 min read"
  },
  {
    title: "Stripe Connect Alternatives for US Marketplaces: What They Cost and Who Each Fits",
    slug: "stripe-alternatives-marketplace",
    description: "Compare Stripe Connect alternatives for US marketplaces: Adyen for Platforms, Finix, PayPal and more. Real 2026 costs, risks, and which one fits your stage.",
    category: "guides",
    readTime: "8 min read",
    path: "/stripe-alternatives-marketplace"
  },
  {
    title: "The Chicken and Egg Problem: How Marketplaces Solve It",
    slug: "marketplace-chicken-and-egg-problem",
    description: "The chicken and egg problem stalls most marketplaces before launch. Real examples, 8 proven strategies, and the payout mistake that kills early supply.",
    category: "guides",
    readTime: "9 min read"
  },
  {
    title: "Marketplace Take Rate: What to Actually Charge in 2026",
    slug: "marketplace-take-rate",
    description: "Marketplace take rate benchmarks by industry, the real formula, and the payment processing cost most founders forget to subtract first.",
    category: "guides",
    readTime: "6 min read"
  },
  {
    title: "What Is Marketplace Liquidity? A Founder's Guide",
    slug: "marketplace-liquidity",
    description: "Marketplace liquidity explained with real formulas, benchmarks by stage, and the payout problem most guides never mention.",
    category: "guides",
    readTime: "9 min read"
  },
  {
    title: "Marketplace Split Payments: How They Work, What Breaks",
    slug: "marketplace-split-payments",
    description: "How marketplace split payments actually work, the two models to choose between, and the five ways they quietly break trust with sellers.",
    category: "guides",
    readTime: "9 min read"
  },
  {
    title: "Source of Funds Requests: What They Mean and How to Respond",
    slug: "source-of-funds",
    description: "Learn why providers request bank statements and source of funds documentation.",
    category: "compliance",
    readTime: "5 min read"
  },
  {
    title: "High-Risk Industries Face Extra Verification: Is Yours One?",
    slug: "industry-verification",
    description: "Understanding why certain industries face additional verification requirements.",
    category: "compliance",
    readTime: "4 min read"
  },
  {
    title: "International Sales and Payment Provider Checks: What to Expect",
    slug: "international-sales",
    description: "Learn why selling internationally can trigger additional verification.",
    category: "compliance",
    readTime: "4 min read"
  },
  {
    title: "Document Requests Explained: Contracts, Invoices, and Agreements",
    slug: "contracts-invoices",
    description: "Understanding why payment providers request contracts and customer agreements.",
    category: "compliance",
    readTime: "5 min read"
  },
  {
    title: "Director ID Verification: What Providers Ask For",
    slug: "why-payment-providers-ask-for-director-documents",
    description: "Understand why payment providers request director documents and how to respond effectively.",
    category: "compliance",
    readTime: "4 min read"
  },
  {
    title: "What Are Payment Scheme Rules and Why They Matter More Than Your Contract",
    slug: "payment-scheme-rules-explained",
    global: true,
    description: "Learn what payment scheme rules are, how flow down provisions work, and why the rules set by Visa and Mastercard often matter more than your provider contract.",
    category: "compliance",
    readTime: "8 min read"
  },
  {
    title: "How Scheme Rules Trigger Reserves, Monitoring Programs and Account Reviews",
    slug: "scheme-rules-reserves-monitoring",
    global: true,
    description: "Learn how card network thresholds from Visa and Mastercard trigger reserves, monitoring programs, and account reviews, and what growing businesses can do to prevent them.",
    category: "compliance",
    readTime: "9 min read"
  },
  {
    title: "When Scheme Rules Apply Differently: Cards, Wallets, Marketplaces and BNPL Explained",
    slug: "scheme-rules-by-payment-method",
    global: true,
    description: "Scheme rules do not apply identically across payment methods. Learn how cards, digital wallets, marketplaces and Buy Now Pay Later models each carry different risk, liability and compliance requirements.",
    category: "compliance",
    readTime: "9 min read"
  },
  // Risk articles
  {
    title: "Stripe Account Freezes in the UK: Common Triggers and Prevention",
    slug: "why-stripe-freezes-accounts-uk",
    description: "Stripe does not freeze accounts at random. Learn the common triggers and how to prevent them.",
    category: "risk",
    readTime: "7 min read"
  },
  {
    title: "Sudden Growth Can Trigger Account Reviews: How to Handle It",
    slug: "why-accounts-get-flagged-after-growth",
    description: "Rapid growth is one of the most common reasons payment accounts are reviewed.",
    category: "risk",
    readTime: "5 min read"
  },
  {
    title: "Account Freezes Without Warning: What Triggers Them",
    slug: "why-payment-accounts-get-frozen-without-warning",
    description: "Payment providers are not always able to warn merchants before taking action.",
    category: "risk",
    readTime: "6 min read"
  },
  {
    title: "Re-Underwriting Explained: When Providers Review Existing Accounts",
    slug: "why-providers-re-underwrite-accounts",
    description: "Approval is not a one-time event. Learn why providers periodically re-underwrite accounts.",
    category: "risk",
    readTime: "5 min read"
  },
  {
    title: "Some Businesses Struggle to Get Approved: The Real Reason",
    slug: "why-some-businesses-never-get-approved",
    description: "Not all businesses are declined because they are doing something wrong.",
    category: "risk",
    readTime: "6 min read"
  },
  {
    title: "Why Payment Providers Reject Growing Businesses",
    slug: "why-payment-providers-reject-growing-businesses",
    global: true,
    description: "Understand why payment providers reject growing businesses and what you can fix before applying to improve your chances of approval.",
    category: "risk",
    readTime: "7 min read"
  },
  // Explainer articles
  {
    title: "Visa and Mastercard Control Card Payments. What Businesses Can and Cannot Do",
    slug: "visa-mastercard-control-card-payments",
    description: "Learn how Visa and Mastercard control the card payment system and what UK and EU businesses can realistically do.",
    category: "explainer",
    readTime: "8 min read"
  },
  {
    title: "What Is an Acquirer and Why Your Payment Provider Needs One",
    slug: "what-is-an-acquirer",
    global: true,
    description: "Understand what an acquirer is, how they connect payment providers to card networks, and why this relationship affects your business.",
    category: "explainer",
    readTime: "6 min read"
  },
  {
    title: "What Is a Merchant Account, and Do You Actually Need One?",
    slug: "what-is-a-merchant-account",
    description: "What a merchant account is, what it costs, and when you need your own.",
    category: "explainer",
    readTime: "8 min read",
    path: "/insights/what-is-a-merchant-account"
  },
  {
    title: "Merchant Acquirer vs Payment Processor: What's the Difference?",
    slug: "merchant-acquirer-vs-payment-processor",
    global: true,
    description: "A merchant acquirer holds your merchant account and takes the financial risk. A payment processor routes the transaction. Here is exactly how they differ.",
    category: "explainer",
    readTime: "7 min read"
  },
  {
    title: "Card Approval Speed and Checkout Abandonment: The Connection Explained",
    slug: "why-card-approval-speed-affects-checkout-abandonment",
    global: true,
    description: "Learn why card approval speed matters for conversion rates and how delays cause checkout abandonment and lost revenue.",
    category: "explainer",
    readTime: "5 min read"
  },
  {
    title: "Same-Day Settlement and Instant Payouts. What Businesses Should Know",
    slug: "same-day-settlement-and-instant-payouts",
    global: true,
    description: "Learn how same-day settlement and instant payouts work, when they help businesses, and the trade-offs involved.",
    category: "explainer",
    readTime: "6 min read"
  },
  {
    title: "Rolling Reserve vs Fixed Reserve: What Merchants Need to Know",
    slug: "rolling-vs-fixed-reserve",
    description: "Understand the difference between rolling and fixed reserves, how each affects your cash flow, and which reserve type you're most likely to encounter.",
    category: "risk",
    readTime: "6 min read"
  },
  {
    title: "Why Your Payout Doesn't Match Your Sales: Settlement Timing Explained",
    slug: "payout-settlement-explained",
    description: "Learn why the amount you receive from your payment provider rarely matches your daily sales, and how fees, reserves, chargebacks, and settlement timing create payout discrepancies.",
    category: "explainer",
    readTime: "7 min read"
  },
  {
    title: "Net vs Gross Settlement: How Payment Providers Calculate Your Payout",
    slug: "net-vs-gross-settlement",
    global: true,
    description: "Understand the difference between net and gross settlement, how each model affects your cash flow, and which providers offer which approach.",
    category: "explainer",
    readTime: "6 min read"
  },
  {
    title: "What Is TRA Exemption and How It Reduces Payment Friction",
    slug: "tra-exemption-reduces-payment-friction",
    description: "Learn how TRA Exemption reduces checkout friction, improves approval rates, and affects conversion for UK and EU businesses.",
    category: "explainer",
    readTime: "7 min read"
  },
  {
    title: "Credit Card Payments Explained: How They Affect Approval, Risk, and Business Growth",
    slug: "credit-card-payments-explained",
    description: "Credit card payments carry more risk and scrutiny than any other payment method. Learn how providers judge card-heavy businesses and how to avoid account freezes.",
    category: "explainer",
    readTime: "9 min read"
  },
  {
    title: "Open Banking Payments in the UK: Faster Settlement, Lower Risk, Fewer Chargebacks",
    slug: "open-banking-payments-uk",
    description: "Learn how Open Banking payments work in the UK, why providers see them as lower risk than cards, and where they can improve payment performance for growing businesses.",
    category: "explainer",
    readTime: "8 min read"
  },
  {
    title: "Apple Pay and Google Pay Explained: Faster Checkout, Lower Risk, Higher Approval Rates",
    slug: "apple-pay-google-pay-explained",
    description: "Learn how Apple Pay and Google Pay improve transaction security, reduce chargebacks, and increase conversion rates. Understand why payment providers trust wallet payments more.",
    category: "explainer",
    readTime: "7 min read"
  },
  {
    title: "Payment Provider Risk Models Explained in Plain English",
    slug: "payment-provider-risk-models",
    global: true,
    description: "Learn why two similar businesses get very different outcomes from payment providers. Understand how risk models work and how to position your business for approval.",
    category: "risk",
    readTime: "10 min read"
  },
  {
    title: "Low Value Transaction (LVT) Exemption: How Small Payments Unlock Higher Approval Rates",
    slug: "low-value-transaction-exemption",
    description: "Learn how the Low Value Transaction exemption under SCA rules can improve card approval rates, reduce checkout friction, and boost conversion for small purchases.",
    category: "explainer",
    readTime: "8 min read"
  },
  {
    title: "Payment Acronyms Merchants Actually Need to Understand (And Which Ones You Can Ignore)",
    slug: "payment-acronyms-explained",
    description: "A clear guide to the payment acronyms that affect approval, cash flow, and costs. Learn which terms matter for your business and which ones you can safely ignore.",
    category: "explainer",
    readTime: "10 min read"
  },
  {
    title: "The Only Payment Method With a 100% Success Rate (On Part of Your Transactions)",
    slug: "wallet-payments-guaranteed-success",
    global: true,
    description: "Wallet payments are the only method that can reach a 100% success rate. Learn why wallet spend never fails, how refund-to-wallet strategies reduce chargebacks, and when wallets make sense for your business.",
    category: "explainer",
    readTime: "8 min read"
  },
  {
    title: "The Provider Appetite Index: Why Payment Processors Say No (And How to Get a Yes)",
    slug: "provider-appetite-index",
    global: true,
    description: "Payment processors don't randomly accept or decline merchants. Learn how underwriting appetite works, why applications get rejected, and how to match your business to the right provider.",
    category: "risk",
    readTime: "12 min read"
  },
  // Guides
  {
    title: "Buy Now Pay Later for UK Merchants: The Practical Guide",
    slug: "buy-now-pay-later-uk",
    description: "BNPL can lift conversion rates by 20–30% and increase average order value significantly. How to evaluate Klarna, Clearpay, and other providers, and what it means for your payment stack.",
    category: "guides",
    readTime: "6 min read"
  },
  {
    title: "What To Do When a Payment Provider Asks for More Documents",
    slug: "what-to-do-when-provider-asks-for-documents",
    global: true,
    description: "Learn why document requests happen, what they usually mean, and how to respond with confidence.",
    category: "compliance",
    readTime: "6 min read"
  },
  {
    title: "Chargebacks: Why They Happen, How Much They Really Cost, and How Merchants Can Avoid Them",
    slug: "chargebacks-what-they-are-and-how-to-avoid-them",
    description: "Chargebacks cost merchants billions every year and put payment accounts at risk. Learn why they happen, how much they really cost, and how to reduce them.",
    category: "guides",
    readTime: "8 min read"
  },
  {
    title: "How Businesses Earn Recurring Commission by Referring Payment Providers",
    slug: "referral-commission-guide",
    description: "Learn how platforms, agencies, and consultants can earn ongoing revenue share by making qualified payment provider introductions.",
    category: "guides",
    readTime: "7 min read"
  },
  {
    title: "You Lost a Chargeback: What Happens Next and How to Recover",
    slug: "chargeback-loss-recovery",
    description: "Lost a chargeback dispute? Learn what happens to your account, how it affects your standing with providers and card networks, and what steps to take next.",
    category: "guides",
    readTime: "8 min read"
  },
  // Provider Deep Dives
  {
    title: "Adyen: The Single Platform That Rewrote the Enterprise Payments Playbook",
    slug: "adyen-enterprise-payments-platform",
    description: "How Adyen's unified approach to acquiring, gateway, and risk management is transforming global commerce for the world's largest brands.",
    category: "providers",
    readTime: "10 min read"
  },
  {
    title: "Stripe: The Engine That Built the Modern Internet Economy",
    slug: "stripe-payment-platform",
    global: true,
    description: "How Stripe's API-first approach and unified financial infrastructure revolutionized digital commerce.",
    category: "providers",
    readTime: "10 min read"
  },
  {
    title: "Checkout.com: The High Performance Platform Built for Global Ambition",
    slug: "checkout-com-enterprise-platform",
    global: true,
    description: "How Checkout.com's modular architecture delivers superior authorization rates and granular control for high growth global merchants.",
    category: "providers",
    readTime: "8 min read"
  },
  {
    title: "Shift4 Payments: The Global Payments Giant Most Businesses Have Never Heard Of",
    slug: "shift4-payments-platform",
    description: "Learn what Shift4 offers, who they serve best, and why they matter for businesses choosing a long term payment partner.",
    category: "providers",
    readTime: "9 min read"
  },
  {
    title: "Enterprise Payment Providers: Strength Comparison",
    slug: "enterprise-provider-comparison",
    description: "A founder-level comparison of Adyen, Shift4, and Checkout.com. No marketing fluff, just real differences in risk appetite, underwriting, and operational fit.",
    category: "providers",
    readTime: "5 min read"
  },
  {
    title: "Fiserv and the First Data Legacy: Who It Actually Fits, and Where It Doesn't",
    slug: "fiserv-payments-platform",
    global: true,
    description: "Fiserv operates across acquiring, issuing, bank infrastructure, and Clover POS. Learn where it performs well, where friction appears, and which business profiles benefit most.",
    category: "providers",
    readTime: "9 min read"
  },
  {
    title: "Adyen vs PayPal: Fees and Features Comparison",
    slug: "comparisons/adyen-vs-paypal",
    global: true,
    description: "Adyen vs PayPal compared: fees, enterprise fit, and whether PayPal works as a payment method on Adyen. Real numbers, verified ratings.",
    category: "providers",
    readTime: "8 min read",
    isSubfolder: true
  },
  {
    title: "Checkout.com vs PayPal: Enterprise Rates vs Consumer Trust",
    slug: "comparisons/checkout-com-vs-paypal",
    global: true,
    description: "Checkout.com quotes custom enterprise pricing. PayPal publishes a flat 2.99% to 3.49% + $0.49. Verified ratings and an honest fit-based verdict.",
    category: "providers",
    readTime: "8 min read",
    isSubfolder: true
  },
  {
    title: "Adyen vs TrustCommerce: Enterprise vs Healthcare Payments",
    slug: "comparisons/adyen-vs-trustcommerce",
    global: true,
    description: "Adyen is a global enterprise commerce platform. TrustCommerce is a HIPAA-native healthcare payments specialist. See which one actually applies to you.",
    category: "providers",
    readTime: "8 min read",
    isSubfolder: true
  },
  {
    title: "Adyen vs Checkout.com: Enterprise Payments Compared",
    slug: "comparisons/adyen-vs-checkout-com",
    global: true,
    description: "Both use custom interchange-plus pricing and target enterprise merchants. Verified ratings and real architectural differences, not just marketing claims.",
    category: "providers",
    readTime: "8 min read",
    isSubfolder: true
  },
  {
    title: "Stripe vs PayPal: Fees and Features Comparison",
    slug: "comparisons/stripe-vs-paypal",
    global: true,
    description: "Stripe charges 2.9% + $0.30. PayPal charges 2.99% to 3.49% + $0.49. Real cost math, verified ratings, and an honest verdict for 2026.",
    category: "providers",
    readTime: "8 min read",
    isSubfolder: true
  },
  {
    title: "Stripe vs TrustCommerce: Which Fits Your Healthcare Business",
    slug: "comparisons/stripe-vs-trustcommerce",
    global: true,
    description: "Stripe is a general-purpose processor with flat pricing. TrustCommerce is a HIPAA-native healthcare payments platform. See which one actually fits.",
    category: "providers",
    readTime: "8 min read",
    isSubfolder: true
  },
  {
    title: "Stripe vs Checkout.com: Fees and Features Comparison",
    slug: "comparisons/stripe-vs-checkout-com",
    global: true,
    description: "Stripe publishes a flat 2.9% + $0.30 rate. Checkout.com quotes custom interchange-plus pricing. Real numbers, verified ratings, and an honest verdict.",
    category: "providers",
    readTime: "9 min read",
    isSubfolder: true
  },
  {
    title: "Stripe vs Adyen: Fees and Features Comparison",
    slug: "stripe-vs-adyen",
    global: true,
    description: "Stripe charges a flat 2.9% + $0.30. Adyen uses interchange-plus with no published rate. Real pricing math, contract terms, and verified reviews.",
    category: "providers",
    readTime: "10 min read"
  },
  {
    title: "Shift4 vs Stripe: Choosing the Right Payment Engine for Your Enterprise",
    slug: "shift4-vs-stripe-enterprise",
    global: true,
    description: "A strategic comparison of Shift4 and Stripe for enterprise payments. Learn how their pricing, risk models, and commerce capabilities differ to find the right fit.",
    category: "providers",
    readTime: "9 min read"
  },
  {
    title: "Adyen vs First Data: Which Enterprise Processor Wins?",
    slug: "adyen-vs-first-data",
    description: "A strategic comparison of Adyen's unified global platform versus First Data's bank led acquiring infrastructure. Learn which payment model fits your business.",
    category: "providers",
    readTime: "9 min read"
  },
  {
    title: "PayPal: From Online Payments Pioneer to Global Consumer Network",
    slug: "paypal-payment-platform",
    description: "Understand where PayPal fits in the payments landscape, how its consumer trust drives conversion, and which businesses benefit most from adding PayPal to their payment stack.",
    category: "providers",
    readTime: "10 min read"
  },
  // Provider Fit Guides
  {
    title: "High-Risk Ecommerce Payment Processing: How Merchant Accounts, Reserves and Approval Work",
    slug: "high-risk-ecommerce-payment-processing",
    description: "What makes ecommerce high risk, 2026 Visa chargeback thresholds, reserves and costs, how underwriting works, and how to get approved and stay stable.",
    category: "provider-fit",
    readTime: "14 min read"
  },
  {
    title: "High Risk Merchant Account Providers (2026): 6 Options Compared Honestly",
    slug: "high-risk-merchant-account-providers",
    description: "Six US high-risk providers compared on pricing, reserves, approval and fit.",
    category: "provider-fit",
    readTime: "10 min read",
    path: "/insights/high-risk-merchant-account-providers"
  },
  {
    title: "Best Payment Processor for Small US Business (2026)",
    slug: "best-payment-processor-for-small-business",
    path: "/insights/best-payment-processor-for-small-business",
    description: "Square, Stripe, PayPal and Helcim compared on one $15,000-a-month example: real monthly cost, approval requirements, and which ones decline you.",
    category: "provider-fit",
    readTime: "9 min read"
  },
  {
    title: "Choosing the Right Payment Provider for Subscription and SaaS Businesses",
    slug: "payment-provider-subscription-business",
    description: "Learn what subscription and SaaS businesses need from a payment provider, including recurring billing, dunning logic, and fraud exposure.",
    category: "provider-fit",
    readTime: "7 min read"
  },
  {
    title: "MCC 5812: Payment Gateways for UK Restaurants and Food Businesses",
    slug: "mcc-5812-payment-gateway-uk",
    description: "What MCC 5812 means for your restaurant or food business, why hospitality triggers reserves, and which payment processors support restaurant models.",
    category: "provider-fit",
    readTime: "7 min read"
  },
  {
    title: "Best Payment Acquirers for Food Delivery Platforms",
    slug: "best-acquirers-food-delivery",
    description: "Why food delivery platforms face unique payment challenges and which acquirers can handle high transaction velocity, refund patterns, and marketplace payouts.",
    category: "provider-fit",
    readTime: "8 min read"
  },
  // E-commerce
  {
    title: "Maximizing Subscription Revenue: Payment Success Rates and Risk Management for Recurring Billing",
    slug: "ecommerce/subscription-revenue-recurring-billing",
    description: "Learn how subscription businesses can improve payment success rates, reduce involuntary churn, and choose the right payment infrastructure for recurring billing.",
    category: "ecommerce",
    readTime: "12 min read",
    isSubfolder: true
  },
  {
    title: "Beyond the 1%: Navigating Chargeback Thresholds With High Risk Payment Processors",
    slug: "ecommerce/chargeback-thresholds-high-risk-processors",
    global: true,
    description: "Learn how chargeback thresholds work, why standard processors reject high dispute businesses, and how to find a payment provider that supports your risk profile.",
    category: "ecommerce",
    readTime: "11 min read",
    isSubfolder: true
  },
  {
    title: "Hidden Payment Processor Fees: What to Look For Before You Sign",
    slug: "hidden-payment-processor-fees",
    global: true,
    description: "PCI fees, batch fees, early termination charges. Here is every fee processors bury in contracts, what they cost, and how to negotiate them out.",
    category: "fees",
    readTime: "9 min read"
  },
  {
    title: "How to Choose a Payment Processor: The Business Owner's Guide",
    slug: "how-to-choose-a-payment-processor",
    global: true,
    description: "A practical framework for choosing a payment processor: pricing models, hidden fees, risk alignment, integration fit, and the real cost of switching later.",
    category: "guides",
    readTime: "10 min read"
  },
  {
    title: "How Payment Processors Classify Your Business Vertical (and Why It Matters)",
    slug: "payment-processor-business-vertical-classification",
    global: true,
    description: "Payment processors assign a four-digit MCC code to every merchant that determines your interchange rate, approval odds, and risk scrutiny.",
    category: "compliance",
    readTime: "9 min read"
  },
  {
    title: "Digital Product Chargebacks and Refunds: What Your Payment Processor Does About It",
    slug: "digital-product-chargebacks-refunds-payment-processor",
    global: true,
    description: "Digital goods have a 1.8% average chargeback rate - more than triple the rate for physical goods. Here is what processors do about it.",
    category: "ecommerce",
    readTime: "10 min read"
  },
  {
    title: "Mastercard's 2026 3DS Authentication Fee Changes in Europe",
    slug: "mastercard-3ds-authentication-fee-changes-europe",
    global: true,
    description: "What changed in Mastercard's EMV 3DS Authentication Fee from 29 July 2026, and how SCA exemptions reduce your exposure to it.",
    category: "fees",
    readTime: "8 min read"
  }
];

/**
 * Get the URL for an insight article
 */
export const getInsightUrl = (insight: Insight): string => {
  if (insight.path) return insight.path;
  // Provider fit guides use root-level URLs
  if (insight.category === "provider-fit") {
    return `/${insight.slug}`;
  }
  // Subfolder articles already have their path in the slug
  return `/insights/${insight.slug}`;
};

/**
 * Filter insights by category and optional search query
 */
export const filterInsights = (
  insights: Insight[],
  category: InsightCategory,
  searchQuery: string = ""
): Insight[] => {
  return insights.filter((insight) => {
    const text = `${insight.title} ${insight.description}`.toLowerCase();
    // Split query on spaces, match if ANY word is found (OR logic)
    const words = searchQuery.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const matchesSearch = words.length === 0 || words.some((word) => text.includes(word));
    const matchesFilter = category === "all" || insight.category === category;
    return matchesSearch && matchesFilter;
  });
};
