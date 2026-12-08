// Provider recommendation engine shared by quiz-recommendation and
// submit-assessment. Moved here unchanged from quiz-recommendation/index.ts so
// both functions score providers identically.
//
// Files under _shared/ are not deployed as functions; they are bundled into each
// function that imports them.

// ============================================================================
// TYPES
// ============================================================================

type PaymentType = "online" | "in-person" | "marketplace" | "subscriptions";
type TerminalType = "wired" | "portable-sim" | "none";
// "both" is legacy shorthand for UK+EU: it predates US support and must never
// satisfy a US requirement. See providerCoversRegion below.
type Region = "UK" | "EU" | "US" | "both";
type RiskLevel = "green" | "amber" | "red";
export type Segment =
  | "self-hosted"
  | "marketplace"
  | "saas"
  | "multi-location"
  | "in-store"
  | "high-risk"
  | "shopify"
  | "unknown";

interface ProviderConfig {
  id: string;
  name: string;
  description: string;
  paymentTypes: PaymentType[];
  terminalSupport: TerminalType[];
  marketplaceCapability: boolean;
  splitPaymentsSupport: boolean;
  regions: Region[];
  minimumMonthlyVolume: number;
  riskAppetite: Record<string, RiskLevel>;
  exclusions: string[];
  strengths: string[];
  // Segments this provider is especially strong for (secondary scoring axis)
  segmentFit?: Segment[];
}

export interface QuizAnswers {
  salesChannel: string;
  businessType: string;
  priorities: string[];
  location: string;
  monthlyVolume: string;
  avgTransaction: string;
  features: string[];
  industry?: string;
  deliveryTimeline?: string;
  // Platform & segmentation
  platform?: string;
  segment?: Segment;
}

export interface EliminatedProvider {
  name: string;
  reason: string;
}

export interface RecommendationResult {
  bestMatch: { name: string; description: string; reasons: string[]; score?: number };
  acceptable: { name: string; description: string; reasons: string[] }[];
  avoid: EliminatedProvider[];
  riskConfidence: "high" | "medium" | "low";
  reserveProbability: "low" | "moderate" | "elevated";
}

// ============================================================================
// PROVIDER REGISTRY
// ============================================================================

const PROVIDER_REGISTRY: ProviderConfig[] = [
  { id: "square", name: "Square", description: "All-in-one solution for businesses that sell in-person, with easy-to-use POS hardware and integrated online tools.", paymentTypes: ["online", "in-person"], terminalSupport: ["wired", "portable-sim"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["both", "US"], minimumMonthlyVolume: 0, riskAppetite: { "retail": "green", "hospitality": "green", "food-beverage": "green", "professional-services": "green", "ecommerce": "green", "gambling": "red", "adult": "red", "crypto": "red", "subscription-ecommerce": "amber", "food-delivery": "green", "ticketing": "red", "education": "green", "gaming": "red" }, exclusions: ["gambling", "adult", "crypto"], strengths: ["in-person", "pos-hardware", "easy-setup", "retail", "restaurants"], segmentFit: ["multi-location", "in-store"] },
  { id: "paypal", name: "PayPal", description: "Trusted by millions of buyers worldwide, ideal for businesses wanting instant credibility and easy checkout.", paymentTypes: ["online"], terminalSupport: ["none"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["both", "US"], minimumMonthlyVolume: 0, riskAppetite: { "ecommerce": "green", "retail": "green", "digital-goods": "green", "gambling": "red", "adult": "red", "crypto": "red", "subscription-ecommerce": "green", "food-delivery": "amber", "ticketing": "amber", "education": "green", "gaming": "red" }, exclusions: ["gambling", "adult", "crypto"], strengths: ["trusted-brand", "buyer-protection", "easy-setup", "low-volume-friendly"] },
  { id: "adyen", name: "Adyen", description: "Enterprise-grade payment platform for high-volume international businesses and marketplaces.", paymentTypes: ["online", "in-person", "marketplace", "subscriptions"], terminalSupport: ["wired", "portable-sim"], marketplaceCapability: true, splitPaymentsSupport: true, regions: ["both", "US"], minimumMonthlyVolume: 50000, riskAppetite: { "ecommerce": "green", "marketplace": "green", "travel": "green", "retail": "green", "hospitality": "green", "gambling": "amber", "adult": "red", "subscription-ecommerce": "green", "food-delivery": "green", "ticketing": "green", "education": "green", "gaming": "amber" }, exclusions: ["adult"], strengths: ["enterprise", "international", "omnichannel", "high-volume", "unified-commerce"], segmentFit: ["self-hosted", "marketplace", "saas", "multi-location", "high-risk"] },
  { id: "datman", name: "Datman", description: "Specialist in native split payments, revenue sharing, and marketplace payouts for UK platforms.", paymentTypes: ["online", "marketplace"], terminalSupport: ["none"], marketplaceCapability: true, splitPaymentsSupport: true, regions: ["UK"], minimumMonthlyVolume: 10000, riskAppetite: { "marketplace": "green", "franchise": "green", "hospitality": "green", "delivery": "green", "ecommerce": "green", "gambling": "red", "adult": "red", "subscription-ecommerce": "amber", "food-delivery": "green", "ticketing": "amber", "education": "amber", "gaming": "red" }, exclusions: ["gambling", "adult"], strengths: ["marketplace", "split-payments", "revenue-share", "uk-specialist"], segmentFit: ["marketplace"] },
  { id: "sumup", name: "SumUp", description: "Perfect for small businesses with affordable card readers and no monthly fees.", paymentTypes: ["in-person", "online"], terminalSupport: ["portable-sim"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["both"], minimumMonthlyVolume: 0, riskAppetite: { "retail": "green", "hospitality": "green", "mobile-vendor": "green", "market-stall": "green", "professional-services": "green", "gambling": "red", "adult": "red", "subscription-ecommerce": "red", "food-delivery": "green", "ticketing": "red", "education": "green", "gaming": "red" }, exclusions: ["gambling", "adult"], strengths: ["low-volume", "portable", "no-monthly-fees", "simple-pricing"] },
  { id: "zettle", name: "Zettle (PayPal)", description: "PayPal's POS solution for in-person payments with seamless PayPal integration.", paymentTypes: ["in-person", "online"], terminalSupport: ["portable-sim", "wired"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["both"], minimumMonthlyVolume: 0, riskAppetite: { "retail": "green", "hospitality": "green", "food-beverage": "green", "gambling": "red", "adult": "red", "subscription-ecommerce": "red", "food-delivery": "green", "ticketing": "red", "education": "green", "gaming": "red" }, exclusions: ["gambling", "adult"], strengths: ["in-person", "paypal-integration", "small-business"] },
  { id: "worldpay", name: "Worldpay", description: "One of the UK's largest payment processors with comprehensive merchant services.", paymentTypes: ["online", "in-person", "subscriptions"], terminalSupport: ["wired", "portable-sim"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["both", "US"], minimumMonthlyVolume: 5000, riskAppetite: { "retail": "green", "hospitality": "green", "ecommerce": "green", "travel": "amber", "gambling": "amber", "adult": "red", "subscription-ecommerce": "green", "food-delivery": "green", "ticketing": "amber", "education": "green", "gaming": "amber" }, exclusions: ["adult"], strengths: ["established", "uk-presence", "traditional-merchant-services"], segmentFit: ["self-hosted", "multi-location"] },
  { id: "barclaycard", name: "Barclaycard Payments", description: "Traditional UK bank-backed payment processing with strong high-street presence.", paymentTypes: ["online", "in-person"], terminalSupport: ["wired", "portable-sim"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["UK"], minimumMonthlyVolume: 3000, riskAppetite: { "retail": "green", "hospitality": "green", "professional-services": "green", "ecommerce": "green", "gambling": "red", "adult": "red", "crypto": "red", "subscription-ecommerce": "green", "food-delivery": "green", "ticketing": "amber", "education": "green", "gaming": "red" }, exclusions: ["gambling", "adult", "crypto"], strengths: ["bank-backed", "uk-established", "traditional"] },
  { id: "takepayments", name: "takepayments", description: "UK-focused card machine provider with straightforward pricing for small businesses.", paymentTypes: ["in-person", "online"], terminalSupport: ["wired", "portable-sim"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["UK"], minimumMonthlyVolume: 0, riskAppetite: { "retail": "green", "hospitality": "green", "mobile-vendor": "green", "professional-services": "green", "gambling": "red", "adult": "red", "subscription-ecommerce": "red", "food-delivery": "green", "ticketing": "red", "education": "green", "gaming": "red" }, exclusions: ["gambling", "adult"], strengths: ["uk-focused", "simple", "card-machines"] },
  { id: "braintree", name: "Braintree", description: "PayPal-owned platform with robust subscription billing and developer tools.", paymentTypes: ["online", "subscriptions", "marketplace"], terminalSupport: ["none"], marketplaceCapability: true, splitPaymentsSupport: true, regions: ["both", "US"], minimumMonthlyVolume: 5000, riskAppetite: { "ecommerce": "green", "saas": "green", "subscription": "green", "marketplace": "green", "gambling": "red", "adult": "red", "subscription-ecommerce": "green", "food-delivery": "amber", "ticketing": "green", "education": "green", "gaming": "red" }, exclusions: ["gambling", "adult"], strengths: ["subscriptions", "developer-friendly", "paypal-venmo", "recurring-billing"], segmentFit: ["saas", "marketplace"] },
  { id: "mollie", name: "Mollie", description: "European payment service provider known for simple integration and local payment methods.", paymentTypes: ["online", "subscriptions"], terminalSupport: ["portable-sim"], marketplaceCapability: true, splitPaymentsSupport: true, regions: ["both"], minimumMonthlyVolume: 0, riskAppetite: { "ecommerce": "green", "saas": "green", "retail": "green", "hospitality": "green", "gambling": "red", "adult": "red", "subscription-ecommerce": "green", "food-delivery": "green", "ticketing": "green", "education": "green", "gaming": "red" }, exclusions: ["gambling", "adult"], strengths: ["european", "local-payment-methods", "simple-integration", "transparent-pricing"], segmentFit: ["self-hosted", "saas", "marketplace"] },
  { id: "klarna", name: "Klarna", description: "Buy now, pay later specialist with strong consumer brand recognition.", paymentTypes: ["online"], terminalSupport: ["none"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["both"], minimumMonthlyVolume: 10000, riskAppetite: { "ecommerce": "green", "fashion": "green", "retail": "green", "gambling": "red", "adult": "red", "crypto": "red", "subscription-ecommerce": "amber", "food-delivery": "red", "ticketing": "red", "education": "red", "gaming": "red" }, exclusions: ["gambling", "adult", "crypto"], strengths: ["bnpl", "consumer-financing", "checkout-boost", "fashion-retail"] },
  { id: "checkout-com", name: "Checkout.com", description: "Enterprise payment platform with global coverage and advanced fraud prevention.", paymentTypes: ["online", "subscriptions", "marketplace"], terminalSupport: ["none"], marketplaceCapability: true, splitPaymentsSupport: true, regions: ["both", "US"], minimumMonthlyVolume: 100000, riskAppetite: { "ecommerce": "green", "travel": "green", "gaming": "amber", "crypto": "amber", "gambling": "amber", "adult": "red", "subscription-ecommerce": "green", "food-delivery": "green", "ticketing": "green", "education": "green" }, exclusions: ["adult"], strengths: ["enterprise", "global", "high-volume", "fraud-prevention"], segmentFit: ["self-hosted", "marketplace", "saas", "multi-location", "high-risk"] },
  { id: "trust-payments", name: "Trust Payments", description: "Specializes in higher-risk industries and complex payment requirements.", paymentTypes: ["online", "in-person"], terminalSupport: ["wired", "portable-sim"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["both"], minimumMonthlyVolume: 10000, riskAppetite: { "travel": "green", "hospitality": "green", "ecommerce": "green", "nutraceuticals": "amber", "cbd": "amber", "gambling": "amber", "adult": "red", "subscription-ecommerce": "green", "food-delivery": "amber", "ticketing": "green", "education": "green", "gaming": "amber" }, exclusions: ["adult"], strengths: ["higher-risk", "travel", "specialist-industries"], segmentFit: ["high-risk"] },
  { id: "revolut-business", name: "Revolut Business", description: "Modern business account with integrated payment acceptance and multi-currency support.", paymentTypes: ["online", "in-person"], terminalSupport: ["portable-sim"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["both"], minimumMonthlyVolume: 0, riskAppetite: { "ecommerce": "green", "saas": "green", "professional-services": "green", "retail": "green", "gambling": "red", "adult": "red", "crypto": "amber", "subscription-ecommerce": "green", "food-delivery": "green", "ticketing": "amber", "education": "green", "gaming": "red" }, exclusions: ["gambling", "adult"], strengths: ["multi-currency", "modern-banking", "international", "fast-setup", "fast-settlement"] },
  { id: "gocardless", name: "GoCardless", description: "Specialist in recurring Direct Debit payments for subscriptions and invoicing.", paymentTypes: ["subscriptions"], terminalSupport: ["none"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["both"], minimumMonthlyVolume: 0, riskAppetite: { "saas": "green", "subscription": "green", "utilities": "green", "membership": "green", "professional-services": "green", "gambling": "red", "adult": "red", "subscription-ecommerce": "green", "food-delivery": "red", "ticketing": "red", "education": "green", "gaming": "red" }, exclusions: ["gambling", "adult"], strengths: ["direct-debit", "recurring", "low-fees", "subscription-focused"], segmentFit: ["saas"] },
  { id: "dojo", name: "Dojo", description: "UK card machine provider with next-day settlements and simple pricing.", paymentTypes: ["in-person", "online"], terminalSupport: ["wired", "portable-sim"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["UK"], minimumMonthlyVolume: 0, riskAppetite: { "retail": "green", "hospitality": "green", "food-beverage": "green", "professional-services": "green", "gambling": "red", "adult": "red", "subscription-ecommerce": "red", "food-delivery": "green", "ticketing": "red", "education": "green", "gaming": "red" }, exclusions: ["gambling", "adult"], strengths: ["fast-settlement", "uk-focused", "card-machines", "hospitality"], segmentFit: ["multi-location"] },
  { id: "opp", name: "OPP (Online Payment Platform)", description: "Specialist marketplace payment platform with strong support for complex payout structures.", paymentTypes: ["online", "marketplace"], terminalSupport: ["none"], marketplaceCapability: true, splitPaymentsSupport: true, regions: ["both"], minimumMonthlyVolume: 20000, riskAppetite: { "marketplace": "green", "franchise": "green", "platform": "green", "ecommerce": "green", "gambling": "red", "adult": "red", "subscription-ecommerce": "amber", "food-delivery": "amber", "ticketing": "green", "education": "amber", "gaming": "red" }, exclusions: ["gambling", "adult"], strengths: ["marketplace-specialist", "split-payments", "flexible-payouts", "platform-focus"], segmentFit: ["marketplace"] },
  { id: "elavon", name: "Elavon", description: "Major global payment processor with strong presence in hospitality and retail.", paymentTypes: ["online", "in-person"], terminalSupport: ["wired", "portable-sim"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["both", "US"], minimumMonthlyVolume: 5000, riskAppetite: { "retail": "green", "hospitality": "green", "travel": "green", "ecommerce": "green", "gambling": "red", "adult": "red", "subscription-ecommerce": "green", "food-delivery": "green", "ticketing": "green", "education": "green", "gaming": "red" }, exclusions: ["gambling", "adult"], strengths: ["enterprise", "hospitality", "global-reach", "travel"], segmentFit: ["multi-location", "in-store"] },
  { id: "airwallex", name: "Airwallex", description: "Global payments platform optimized for international businesses and multi-currency operations.", paymentTypes: ["online"], terminalSupport: ["none"], marketplaceCapability: true, splitPaymentsSupport: true, regions: ["both", "US"], minimumMonthlyVolume: 10000, riskAppetite: { "ecommerce": "green", "saas": "green", "marketplace": "green", "professional-services": "green", "gambling": "red", "adult": "red", "subscription-ecommerce": "green", "food-delivery": "amber", "ticketing": "amber", "education": "green", "gaming": "red" }, exclusions: ["gambling", "adult"], strengths: ["multi-currency", "international", "fx-optimization", "global-payouts"], segmentFit: ["self-hosted", "marketplace"] },
  { id: "stripe", name: "Stripe", description: "Developer-first payment platform with a powerful billing engine, ideal for online and subscription businesses.", paymentTypes: ["online", "subscriptions", "marketplace"], terminalSupport: ["none"], marketplaceCapability: true, splitPaymentsSupport: true, regions: ["both", "US"], minimumMonthlyVolume: 0, riskAppetite: { "ecommerce": "green", "saas": "green", "subscription": "green", "marketplace": "green", "digital-goods": "green", "professional-services": "green", "fashion": "green", "gambling": "red", "adult": "red", "crypto": "red", "cbd": "red", "subscription-ecommerce": "green", "food-delivery": "green", "ticketing": "green", "education": "green", "gaming": "red" }, exclusions: ["gambling", "adult", "crypto", "cbd", "firearms", "tobacco"], strengths: ["developer-friendly", "subscriptions", "recurring-billing", "dunning", "transparent-pricing", "international", "easy-setup"], segmentFit: ["self-hosted", "saas"] },
  { id: "stripe-connect", name: "Stripe Connect", description: "Stripe's marketplace product with automated seller onboarding, payouts, and built-in compliance.", paymentTypes: ["online", "marketplace", "subscriptions"], terminalSupport: ["none"], marketplaceCapability: true, splitPaymentsSupport: true, regions: ["both", "US"], minimumMonthlyVolume: 0, riskAppetite: { "marketplace": "green", "platform": "green", "ecommerce": "green", "saas": "green", "gambling": "red", "adult": "red", "crypto": "red", "subscription-ecommerce": "green", "food-delivery": "green", "ticketing": "green", "education": "green", "gaming": "red" }, exclusions: ["gambling", "adult", "crypto"], strengths: ["marketplace", "split-payments", "seller-onboarding", "automated-payouts", "developer-friendly", "easy-setup"], segmentFit: ["marketplace"] },
  { id: "wise", name: "Wise Business", description: "Low-cost multi-currency payments with excellent FX rates, strong for EU cross-border ecommerce.", paymentTypes: ["online"], terminalSupport: ["none"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["both"], minimumMonthlyVolume: 0, riskAppetite: { "ecommerce": "green", "saas": "green", "professional-services": "green", "digital-goods": "green", "gambling": "red", "adult": "red", "crypto": "red", "subscription-ecommerce": "amber", "food-delivery": "amber", "ticketing": "amber", "education": "green", "gaming": "red" }, exclusions: ["gambling", "adult", "crypto"], strengths: ["multi-currency", "international", "fx-optimization", "low-fees", "transparent-pricing"], segmentFit: ["self-hosted"] },
  { id: "recurly", name: "Recurly", description: "Purpose-built subscription billing platform with advanced dunning and revenue recognition.", paymentTypes: ["subscriptions", "online"], terminalSupport: ["none"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["both", "US"], minimumMonthlyVolume: 10000, riskAppetite: { "saas": "green", "subscription": "green", "membership": "green", "professional-services": "green", "ecommerce": "green", "gambling": "red", "adult": "red", "subscription-ecommerce": "green", "food-delivery": "red", "ticketing": "amber", "education": "green", "gaming": "red" }, exclusions: ["gambling", "adult"], strengths: ["subscriptions", "recurring-billing", "dunning", "revenue-recognition", "churn-reduction"], segmentFit: ["saas"] },
  { id: "paysafe", name: "Paysafe", description: "Established high-risk specialist with 20+ years supporting regulated and complex industries.", paymentTypes: ["online", "in-person"], terminalSupport: ["wired", "portable-sim"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["both"], minimumMonthlyVolume: 10000, riskAppetite: { "gambling": "green", "gaming": "green", "adult": "amber", "crypto": "amber", "cbd": "amber", "nutraceuticals": "green", "supplements": "amber", "travel": "green", "ticketing": "green", "ecommerce": "green", "subscription-ecommerce": "green", "food-delivery": "amber", "education": "green", "financial-services": "amber" }, exclusions: [], strengths: ["higher-risk", "established", "reliability", "specialist-industries", "chargeback-management"], segmentFit: ["high-risk"] },
  // --- US providers -------------------------------------------------------
  // Sourced from the ChosePayments US Provider Underwriting Matrix. Per that
  // document: compound ratings ("Amber/red", "Green/amber") are recorded at the
  // more conservative value; true marketplace split payouts are unverified for
  // all three so splitPaymentsSupport stays false; and no provider-specific
  // hard exclusions are asserted, because none of the three publishes an
  // authoritative prohibited-business schedule. Volume minimums are not
  // publicly disclosed, so 0 is used rather than an invented floor.
  { id: "quantum-epay", name: "Quantum ePay", description: "US processor with explicit high-risk support, POS, recurring billing and marketplace-seller workflows across several named specialist categories.", paymentTypes: ["online", "in-person", "subscriptions"], terminalSupport: ["none", "wired"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["US"], minimumMonthlyVolume: 0, riskAppetite: { "ecommerce": "green", "retail": "green", "hospitality": "green", "food-beverage": "green", "professional-services": "green", "marketplace": "amber", "subscription-ecommerce": "green", "food-delivery": "amber", "ticketing": "amber", "education": "amber", "gaming": "amber", "gambling": "red", "adult": "red", "crypto": "red" }, exclusions: [], strengths: ["high-risk", "cbd", "firearms", "nutraceuticals", "marketing-services", "pos", "recurring", "multi-gateway", "invoicing"], segmentFit: ["high-risk"] },
  { id: "easy-pay-direct", name: "Easy Pay Direct", description: "US, Canada and EU dedicated-MID provider with the broadest published high-risk and specialty coverage, upfront underwriting, and multi-account transaction routing.", paymentTypes: ["online", "in-person", "subscriptions"], terminalSupport: ["none"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["US", "UK", "EU"], minimumMonthlyVolume: 0, riskAppetite: { "ecommerce": "green", "retail": "green", "hospitality": "green", "food-beverage": "green", "professional-services": "green", "marketplace": "amber", "subscription-ecommerce": "green", "food-delivery": "amber", "ticketing": "amber", "education": "green", "gaming": "green", "gambling": "red", "adult": "amber", "crypto": "red" }, exclusions: [], strengths: ["broad-high-risk", "regulated", "adult", "cbd-hemp", "cannabis", "firearms", "gaming", "subscriptions", "high-ticket", "high-volume", "multi-account-routing", "international"], segmentFit: ["high-risk", "saas"] },
  { id: "payline-data", name: "Payline Data", description: "US general-purpose processor for in-person, online, recurring, software and mobile workflows, with transparent pricing and selective high-risk appetite.", paymentTypes: ["online", "in-person", "subscriptions"], terminalSupport: ["none", "wired"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["US"], minimumMonthlyVolume: 0, riskAppetite: { "ecommerce": "green", "retail": "green", "hospitality": "green", "food-beverage": "green", "professional-services": "green", "marketplace": "amber", "subscription-ecommerce": "amber", "food-delivery": "amber", "ticketing": "amber", "education": "amber", "gaming": "amber", "gambling": "red", "adult": "red", "crypto": "red" }, exclusions: [], strengths: ["general-purpose", "in-person", "online", "recurring", "software-api", "transparent-pricing", "mobile-reader", "selective-high-risk"], segmentFit: ["self-hosted", "in-store"] },
  // Added 2026-10-29 for the US-only assessment. Pricing facts come from the
  // published articles (insights/stripe-alternatives,
  // insights/best-payment-processor-for-small-business). TODO(verify): risk
  // appetite and terminal support are ChosePayments' working view, not taken
  // from a published Helcim or Stax prohibited-business list.
  { id: "helcim", name: "Helcim", description: "Interchange-plus pricing with no monthly fees, contracts or cancellation fees, for US small businesses selling online and in person.", paymentTypes: ["online", "in-person", "subscriptions"], terminalSupport: ["wired", "portable-sim"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["US"], minimumMonthlyVolume: 0, riskAppetite: { "ecommerce": "green", "retail": "green", "food-beverage": "green", "hospitality": "green", "professional-services": "green", "fashion": "green", "digital-goods": "amber", "subscription": "amber", "saas": "amber", "adult": "red", "gambling": "red", "cbd": "red", "crypto": "red", "firearms": "red", "tobacco": "red" }, exclusions: [], strengths: ["transparent-pricing", "interchange-plus", "no-monthly-fees", "in-person", "small-business"], segmentFit: ["self-hosted", "multi-location", "in-store"] },
  // Stax's plans start at $99 a month, so below about $10,000 a month it costs
  // more than flat-rate pricing (see insights/stripe-alternatives). The 10000
  // floor is that advisory threshold, not a Stax rule.
  { id: "stax", name: "Stax", description: "Monthly subscription with interchange passed through at no markup, for US businesses with steady card volume above about $10,000 a month.", paymentTypes: ["online", "in-person", "subscriptions"], terminalSupport: ["wired", "portable-sim"], marketplaceCapability: false, splitPaymentsSupport: false, regions: ["US"], minimumMonthlyVolume: 10000, riskAppetite: { "ecommerce": "green", "retail": "green", "food-beverage": "green", "hospitality": "green", "professional-services": "green", "fashion": "green", "subscription": "amber", "saas": "amber", "adult": "red", "gambling": "red", "cbd": "red", "crypto": "red", "firearms": "red", "tobacco": "red" }, exclusions: [], strengths: ["transparent-pricing", "subscription-pricing", "steady-volume", "in-person"], segmentFit: ["multi-location", "in-store"] },
];

// ============================================================================
// INPUT VALIDATION
// ============================================================================

const MAX_STRING_LENGTH = 200;
const MAX_ARRAY_LENGTH = 20;

const isValidString = (value: unknown): value is string => 
  typeof value === "string" && value.length <= MAX_STRING_LENGTH;

const isValidOptionalString = (value: unknown): value is string | undefined => 
  value === undefined || isValidString(value);

const isValidStringArray = (value: unknown): value is string[] => {
  if (!Array.isArray(value) || value.length > MAX_ARRAY_LENGTH) return false;
  return value.every((item) => isValidString(item));
};

const isValidOptionalStringArray = (value: unknown): value is string[] | undefined =>
  value === undefined || isValidStringArray(value);

export const validateQuizAnswers = (data: unknown): QuizAnswers | null => {
  if (!data || typeof data !== "object") return null;
  
  const obj = data as Record<string, unknown>;
  
  if (!isValidString(obj.salesChannel)) return null;
  if (!isValidString(obj.businessType)) return null;
  if (!isValidString(obj.location)) return null;
  if (!isValidString(obj.monthlyVolume)) return null;
  if (!isValidString(obj.avgTransaction)) return null;
  if (!isValidStringArray(obj.priorities)) return null;
  if (!isValidStringArray(obj.features)) return null;
  if (!isValidOptionalString(obj.industry)) return null;
  if (!isValidOptionalString(obj.deliveryTimeline)) return null;
  if (!isValidOptionalString(obj.platform)) return null;
  if (!isValidOptionalString(obj.segment)) return null;

  return {
    salesChannel: obj.salesChannel as string,
    businessType: obj.businessType as string,
    priorities: obj.priorities as string[],
    location: obj.location as string,
    monthlyVolume: obj.monthlyVolume as string,
    avgTransaction: obj.avgTransaction as string,
    features: obj.features as string[],
    industry: obj.industry as string | undefined,
    deliveryTimeline: obj.deliveryTimeline as string | undefined,
    platform: obj.platform as string | undefined,
    segment: obj.segment as Segment | undefined,
  };
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

const parseMonthlyVolume = (volume: string): number => {
  const volumeMap: Record<string, number> = { "under-5k": 2500, "5k-20k": 12500, "20k-50k": 35000, "50k-100k": 75000, "100k-500k": 300000, "500k-plus": 750000, "under-1k": 500, "1k-5k": 3000, "10k-50k": 30000, "50k-200k": 125000, "200k-plus": 400000, "< £5k": 2500, "£5k–20k": 12500, "£20k–50k": 35000, "£50k–100k": 75000,
    // US assessment (2026-10-29)
    "usd-start": 2500, "usd-under-10k": 6000, "usd-10k-50k": 30000, "usd-50k-250k": 125000, "usd-250k-plus": 400000 };
  return volumeMap[volume] || 10000;
};

// The quiz sends "In person" and "Both online and in person", which the old
// case-sensitive "in-person" check never matched.
const sellsInPerson = (salesChannel: string | undefined): boolean =>
  /in[\s-]?person/i.test(salesChannel || "");

const getRequiredPaymentTypes = (answers: QuizAnswers): PaymentType[] => {
  const types: PaymentType[] = [];
  if (answers.salesChannel?.toLowerCase().includes("online") || answers.salesChannel?.includes("website")) types.push("online");
  if (sellsInPerson(answers.salesChannel) || answers.salesChannel?.includes("physical")) types.push("in-person");
  if (answers.businessType?.includes("marketplace") || answers.businessType?.includes("platform")) types.push("marketplace");
  if (answers.features?.includes("recurring") || answers.features?.includes("subscriptions")) types.push("subscriptions");
  return types.length > 0 ? types : ["online"];
};

const getRequiredRegion = (location: string): Region | null => {
  if (!location) return null;
  // Answers arrive as "UK" / "EU" / "UK & EU" / "US", so this has to be
  // case-insensitive. It previously was not, which meant every location fell
  // through to "both" and the region filter below never eliminated anyone.
  const l = location.toLowerCase();
  if (l.includes("us") || l.includes("united states") || l.includes("usa")) return "US";
  if (l.includes("uk") && l.includes("eu")) return "both";
  if (l.includes("uk") || l === "united-kingdom") return "UK";
  if (l.includes("eu") || l.includes("europe")) return "EU";
  return "both";
};

/**
 * A provider covers a region if it lists it explicitly. The legacy "both" value
 * means UK+EU only, so it deliberately does not satisfy "US" — otherwise every
 * UK/EU provider would be offered to US merchants.
 */
const providerCoversRegion = (provider: ProviderConfig, region: Region): boolean => {
  // "both" as a requirement means the merchant trades in UK *and* EU, so the
  // provider has to cover both — either via the legacy shorthand or explicitly.
  if (region === "both") {
    return provider.regions.includes("both") ||
      (provider.regions.includes("UK") && provider.regions.includes("EU"));
  }
  if (provider.regions.includes(region)) return true;
  if (region === "US") return false;
  return provider.regions.includes("both");
};

const getIndustryFromBusinessType = (businessType: string): string => {
  const industryMap: Record<string, string> = { "ecommerce": "ecommerce", "retail": "retail", "saas": "saas", "marketplace": "marketplace", "hospitality": "hospitality", "restaurant": "food-beverage", "professional-services": "professional-services", "travel": "travel", "subscription": "subscription", "gambling": "gambling", "adult": "adult", "crypto": "crypto", "cbd": "cbd", "nutraceuticals": "nutraceuticals", "subscription-ecommerce": "subscription-ecommerce", "food-delivery": "food-delivery", "ticketing": "ticketing", "education": "education", "gaming": "gaming" };
  for (const [key, value] of Object.entries(industryMap)) {
    if (businessType.toLowerCase().includes(key)) return value;
  }
  return "ecommerce";
};

// ============================================================================
// HARD ELIMINATION (with reasons)
// ============================================================================

// Industries that most providers turn down. Same list as HIGH_RISK_INDUSTRIES in
// src/lib/quiz/quizSegment.ts (edge functions cannot import from src/).
const RESTRICTED_INDUSTRIES = new Set(["adult", "gambling", "cbd", "crypto", "firearms", "tobacco", "supplements", "financial-services"]);

// A provider whose published appetite is built around hard-to-place industries.
const isHighRiskSpecialist = (provider: ProviderConfig): boolean =>
  provider.strengths.some((s) => ["high-risk", "broad-high-risk", "higher-risk", "selective-high-risk", "regulated"].includes(s));

interface EliminationOptions {
  // Keep only how the business takes payments (online, in person); drop the
  // marketplace and subscription extras.
  coreTypesOnly?: boolean;
}

const applyHardElimination = (providers: ProviderConfig[], answers: QuizAnswers, options: EliminationOptions = {}): { survivors: ProviderConfig[]; eliminated: EliminatedProvider[] } => {
  const allRequiredTypes = getRequiredPaymentTypes(answers);
  const requiredPaymentTypes = options.coreTypesOnly
    ? allRequiredTypes.filter((t) => t === "online" || t === "in-person")
    : allRequiredTypes;
  const requiredRegion = getRequiredRegion(answers.location);
  const monthlyVolume = parseMonthlyVolume(answers.monthlyVolume);
  const industry = answers.industry || getIndustryFromBusinessType(answers.businessType);

  const survivors: ProviderConfig[] = [];
  const eliminated: EliminatedProvider[] = [];

  for (const provider of providers) {
    if (!requiredPaymentTypes.every((type) => provider.paymentTypes.includes(type))) {
      eliminated.push({ name: provider.name, reason: `Does not support required payment type` });
      continue;
    }
    if (requiredRegion && !providerCoversRegion(provider, requiredRegion)) {
      eliminated.push({ name: provider.name, reason: `Region mismatch (${requiredRegion} required)` });
      continue;
    }
    if (monthlyVolume < provider.minimumMonthlyVolume) {
      eliminated.push({ name: provider.name, reason: `Volume below minimum (${requiredRegion === "US" ? "$" : "£"}${provider.minimumMonthlyVolume.toLocaleString()})` });
      continue;
    }
    if (provider.exclusions.includes(industry)) {
      eliminated.push({ name: provider.name, reason: `Industry excluded (${industry})` });
      continue;
    }
    if (provider.riskAppetite[industry] === "red") {
      eliminated.push({ name: provider.name, reason: `Risk tolerance exceeded for ${industry}` });
      continue;
    }
    // For a high-risk industry, recommend only providers we have on record as
    // accepting it, or high-risk specialists. A gap in a mainstream provider's
    // data is not a yes (Square was being sent firearms and CBD businesses).
    if (RESTRICTED_INDUSTRIES.has(industry) && provider.riskAppetite[industry] === undefined && !isHighRiskSpecialist(provider)) {
      eliminated.push({ name: provider.name, reason: `Not known to accept ${industry}` });
      continue;
    }
    if (requiredPaymentTypes.includes("marketplace") && !provider.marketplaceCapability) {
      eliminated.push({ name: provider.name, reason: `No marketplace capability` });
      continue;
    }
    survivors.push(provider);
  }

  return { survivors, eliminated };
};

// ============================================================================
// SCORING (rebalanced: risk dominates)
// ============================================================================

interface ScoredProvider { provider: ProviderConfig; score: number; reasons: string[]; }

const scoreProviders = (providers: ProviderConfig[], answers: QuizAnswers): ScoredProvider[] => {
  const monthlyVolume = parseMonthlyVolume(answers.monthlyVolume);
  const industry = answers.industry || getIndustryFromBusinessType(answers.businessType);
  const priorities = answers.priorities || [];

  const segment = answers.segment;

  return providers.map((provider) => {
    let score = 50;
    const reasons: string[] = [];

    // Risk Fit — DOMINANT axis (+40 green, +10 amber)
    const riskLevel = provider.riskAppetite[industry];
    if (riskLevel === "green") { score += 40; reasons.push(`Strong risk fit for ${industry} businesses`); }
    else if (riskLevel === "amber") { score += 10; reasons.push(`Accepts ${industry} businesses with additional review`); }

    // Segment Fit — strong secondary axis (+25 when the provider specialises
    // in the caller's business segment)
    if (segment && segment !== "unknown" && segment !== "shopify" && provider.segmentFit?.includes(segment)) {
      score += 25;
      const segmentReason: Record<string, string> = {
        "self-hosted": "Proven fit for self-hosted ecommerce",
        marketplace: "Specialist in multi-merchant marketplace settlement",
        saas: "Built for recurring subscription billing",
        "multi-location": "Strong omnichannel multi-location support",
        "in-store": "Built for card machines and in-store payments",
        "high-risk": "Experienced with high-risk verticals",
      };
      // "Self-hosted ecommerce" is also the default segment for shops and
      // restaurants that only sell in person, where that line would be wrong.
      const inPersonOnly = segment === "self-hosted" && !getRequiredPaymentTypes(answers).includes("online");
      if (segmentReason[segment] && !inPersonOnly) reasons.unshift(segmentReason[segment]);
    }

    // Volume Alignment — 5-tier system
    if (monthlyVolume < 10000) {
      if (provider.strengths.includes("low-volume") || provider.strengths.includes("simple-pricing") || provider.strengths.includes("no-monthly-fees")) { score += 10; reasons.push("Suited to lower-volume businesses"); }
    } else if (monthlyVolume >= 10000 && monthlyVolume < 50000) {
      if (provider.minimumMonthlyVolume <= 10000) { score += 10; reasons.push("Good fit for small-business volume"); }
    } else if (monthlyVolume >= 50000 && monthlyVolume < 250000) {
      if (provider.strengths.includes("enterprise") || provider.strengths.includes("high-volume")) { score += 15; reasons.push("Built for mid-market volume"); }
    } else if (monthlyVolume >= 250000 && monthlyVolume < 1000000) {
      if (provider.strengths.includes("enterprise") || provider.strengths.includes("high-volume")) { score += 20; reasons.push("Enterprise-grade volume handling"); }
    } else if (monthlyVolume >= 1000000) {
      if (provider.strengths.includes("enterprise") || provider.strengths.includes("high-volume")) { score += 20; reasons.push("Built for high-volume operations"); }
    }

    // Priority Match — +5 each, capped at +20
    let priorityScore = 0;
    if (priorities.includes("low-fees") && provider.strengths.includes("transparent-pricing")) { priorityScore += 5; reasons.push("Transparent pricing"); }
    if (priorities.includes("fast-setup") && provider.strengths.includes("easy-setup")) { priorityScore += 5; reasons.push("Quick onboarding"); }
    if (priorities.includes("international") && provider.strengths.includes("international")) { priorityScore += 5; reasons.push("International payment support"); }
    if (priorities.includes("developer-friendly") && provider.strengths.includes("developer-friendly")) { priorityScore += 5; reasons.push("Developer-friendly APIs"); }
    if (priorities.includes("fast-settlement") && provider.strengths.includes("fast-settlement")) { priorityScore += 5; reasons.push("Fast settlement times"); }
    // From the US assessment's "main problem" question (2026-10-29).
    if (priorities.includes("fraud-prevention") && provider.strengths.includes("fraud-prevention")) { priorityScore += 5; reasons.push("Advanced fraud prevention"); }
    if (priorities.includes("recurring-billing") && (provider.strengths.includes("recurring-billing") || provider.strengths.includes("dunning") || provider.strengths.includes("recurring"))) { priorityScore += 5; reasons.push("Recurring billing and failed-payment recovery"); }
    if (priorities.includes("account-stability") && (provider.strengths.includes("broad-high-risk") || provider.strengths.includes("high-risk") || provider.strengths.includes("selective-high-risk") || provider.strengths.includes("regulated"))) { priorityScore += 5; reasons.push("Underwrites accounts other processors turn down"); }
    score += Math.min(priorityScore, 20);

    // Feature Fit — unchanged
    if (answers.features?.includes("subscriptions") && provider.strengths.includes("subscriptions")) { score += 10; reasons.push("Subscription billing capabilities"); }
    if (answers.features?.includes("split-payments") && provider.splitPaymentsSupport) { score += 15; reasons.push("Native split payment support"); }

    // Channel Match — unchanged
    if (sellsInPerson(answers.salesChannel) && provider.strengths.includes("in-person")) { score += 10; reasons.push("In-person payment solutions"); }

    return { provider, score, reasons };
  });
};

// ============================================================================
// RISK CONFIDENCE + RESERVE PROBABILITY
// ============================================================================

const computeRiskConfidence = (bestMatch: ScoredProvider, survivorCount: number, industry: string, fallbackTriggered: boolean): "high" | "medium" | "low" => {
  if (fallbackTriggered || survivorCount < 3) return "low";
  const riskLevel = bestMatch.provider.riskAppetite[industry];
  if (riskLevel === "green" && survivorCount >= 5) return "high";
  return "medium";
};

const HIGH_RISK_INDUSTRIES = ["gambling", "adult", "crypto", "cbd", "nutraceuticals", "gaming", "ticketing"];

const computeReserveProbability = (industry: string, bestMatchRisk: RiskLevel | undefined): "low" | "moderate" | "elevated" => {
  if (HIGH_RISK_INDUSTRIES.includes(industry)) return "elevated";
  if (bestMatchRisk === "amber") return "moderate";
  return "low";
};

// ============================================================================
// RECOMMENDATION ENGINE
// ============================================================================

export const getRecommendations = (answers: QuizAnswers): RecommendationResult | null => {
  const industry = answers.industry || getIndustryFromBusinessType(answers.businessType);
  let { survivors, eliminated } = applyHardElimination(PROVIDER_REGISTRY, answers);

  // Too few matches: drop only the marketplace and subscription extras. Never
  // relax how the business takes payments (a shop that only sells in person
  // needs card machines), its region, its industry or providers' minimum
  // volume. The old fallback dropped all but the industry rules, and sent
  // in-person-only shops online-only providers. If nothing fits, the result is
  // null and the lead gets the "our team will review your situation" email.
  let fallbackTriggered = false;
  if (survivors.length < 3) {
    const relaxed = applyHardElimination(PROVIDER_REGISTRY, answers, { coreTypesOnly: true });
    if (relaxed.survivors.length > survivors.length) {
      survivors = relaxed.survivors;
      fallbackTriggered = true;
    }
  }
  // A provider recommended through a relaxed step is not one to avoid.
  const survivorNames = new Set(survivors.map((p) => p.name));
  eliminated = eliminated.filter((e) => !survivorNames.has(e.name));

  if (survivors.length === 0) return null;

  const scored = scoreProviders(survivors, answers);
  scored.sort((a, b) => b.score - a.score);

  // Stripe and Stripe Connect are self-serve platforms we don't monetise as
  // processing-merchant leads. Only surface them to non-target leads (Shopify);
  // for every other segment, drop them so the next best processor is recommended.
  const STRIPE_IDS = new Set(["stripe", "stripe-connect"]);
  const pool =
    answers.segment === "shopify"
      ? scored
      : scored.filter((s) => !STRIPE_IDS.has(s.provider.id));

  // Safety net: if filtering somehow emptied the pool (Stripe was the only
  // survivor), fall back to the unfiltered list rather than returning nothing.
  const ranked = pool.length > 0 ? pool : scored;

  const bestMatch = ranked[0];
  const acceptable = ranked.slice(1, 3);

  // Top 5 eliminated providers for the avoid list
  const avoid = eliminated.slice(0, 5);

  const riskConfidence = computeRiskConfidence(bestMatch, survivors.length, industry, fallbackTriggered);
  const reserveProbability = computeReserveProbability(industry, bestMatch.provider.riskAppetite[industry]);

  return {
    bestMatch: { name: bestMatch.provider.name, description: bestMatch.provider.description, reasons: bestMatch.reasons.slice(0, 4), score: bestMatch.score },
    acceptable: acceptable.map((alt) => ({ name: alt.provider.name, description: alt.provider.description, reasons: alt.reasons.slice(0, 3) })),
    avoid,
    riskConfidence,
    reserveProbability,
  };
};
