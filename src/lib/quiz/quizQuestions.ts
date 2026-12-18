// Quiz question configurations and industry options
import type { Question, QuizAnswers } from "@/types/quiz";
import { deriveSegment } from "@/lib/quiz/quizSegment";

/**
 * Industry options for the dropdown question
 * Values map to engine risk keys
 */
export const INDUSTRY_OPTIONS = [
  { label: "E-commerce / Online Retail", value: "ecommerce" },
  { label: "Retail / Physical Store", value: "retail" },
  { label: "Food & Beverage", value: "food-beverage" },
  { label: "Hospitality / Hotels", value: "hospitality" },
  { label: "Professional Services", value: "professional-services" },
  { label: "SaaS / Software", value: "saas" },
  { label: "Travel & Tourism", value: "travel" },
  { label: "Subscription Business", value: "subscription" },
  { label: "Health & Wellness", value: "nutraceuticals" },
  { label: "Fashion & Apparel", value: "fashion" },
  { label: "Digital Products / Services", value: "digital-goods" },
  { label: "Marketplace / Platform", value: "marketplace" },
  { label: "Mobile Vendor / Market Stall", value: "mobile-vendor" },
  { label: "Franchise", value: "franchise" },
  { label: "Delivery Services", value: "delivery" },
  // High-risk verticals (route to the high-risk segment)
  { label: "Adult / Dating", value: "adult" },
  { label: "Gaming / Gambling", value: "gambling" },
  { label: "CBD / Cannabis", value: "cbd" },
  { label: "Cryptocurrency / NFTs", value: "crypto" },
  { label: "Firearms / Weapons", value: "firearms" },
  { label: "Tobacco / Vaping", value: "tobacco" },
  { label: "Supplements / Nutraceuticals", value: "supplements" },
  { label: "Financial Services (non-bank)", value: "financial-services" },
  { label: "Other", value: "ecommerce" },
];

/** The three answers to "How do you take payments?". */
export const SALES_CHANNEL_OPTIONS = ["Online only", "In person only", "Online and in person"] as const;
type SalesChannel = (typeof SALES_CHANNEL_OPTIONS)[number];

const ONLINE: SalesChannel[] = ["Online only", "Online and in person"];
const IN_PERSON: SalesChannel[] = ["In person only", "Online and in person"];

/**
 * "What best describes your business?" options. Each one sets the platform and
 * business type that deriveSegment and the engine already read, so this one
 * question replaces the old platform and business-type questions. `channels`
 * lists the answers to the first question it is shown after: an in-person-only
 * business is never offered an online store, SaaS or marketplace.
 */
export const BUSINESS_MODEL_OPTIONS: {
  label: string;
  platform: string;
  businessType: string;
  marketplace?: boolean;
  channels: SalesChannel[];
}[] = [
  { label: "Online store on Shopify", platform: "Shopify / Shopify Plus", businessType: "Solo business", channels: ONLINE },
  { label: "Online store on another platform (WooCommerce, Magento, custom)", platform: "Custom-built solution", businessType: "Solo business", channels: ONLINE },
  { label: "SaaS or subscription business", platform: "SaaS / Subscription platform", businessType: "Solo business", channels: ONLINE },
  { label: "Marketplace or platform that pays out sellers", platform: "", businessType: "Marketplace or platform", marketplace: true, channels: ONLINE },
  { label: "Services billed online (agency, consultant, coach)", platform: "", businessType: "Solo business", channels: ["Online only"] },
  { label: "Shop, café or restaurant", platform: "", businessType: "In-store business", channels: IN_PERSON },
  { label: "Service business (salon, trades, clinic)", platform: "", businessType: "In-store business", channels: IN_PERSON },
  { label: "Market stall or mobile business", platform: "", businessType: "In-store business", channels: ["In person only"] },
  { label: "Several locations or a franchise", platform: "", businessType: "Multi-location business", channels: IN_PERSON },
];

/** The business options that fit the first answer (all of them before it is given). */
export const businessModelOptionsFor = (salesChannel: string) =>
  BUSINESS_MODEL_OPTIONS.filter(
    (o) => !salesChannel || !(SALES_CHANNEL_OPTIONS as readonly string[]).includes(salesChannel) || o.channels.includes(salesChannel as SalesChannel)
  );

export const VOLUME_OPTIONS = [
  "Just getting started",
  "Under $10k",
  "$10k–$50k",
  "$50k–$250k",
  "$250k+",
];

/**
 * "What's the main problem you want to fix?" options, with what each one
 * feeds into the engine: a priority code (scored against provider strengths)
 * and, for seller payouts, the split-payments feature.
 */
export const CHALLENGE_OPTIONS: { label: string; priority?: string; feature?: string }[] = [
  { label: "Fees are too high", priority: "low-fees" },
  { label: "Account frozen, restricted or funds held", priority: "account-stability" },
  { label: "Declined or turned away by providers", priority: "account-stability" },
  { label: "Chargebacks or fraud", priority: "fraud-prevention" },
  { label: "Slow payouts", priority: "fast-settlement" },
  { label: "Failed recurring payments", priority: "recurring-billing" },
  { label: "Paying out sellers", feature: "split-payments" },
  { label: "Starting out and need my first provider", priority: "fast-setup" },
];

/**
 * The problems that fit the earlier answers: seller payouts only for a
 * marketplace, failed recurring payments only for a business that bills online.
 */
export const challengeOptionsFor = (answers: QuizAnswers) =>
  CHALLENGE_OPTIONS.filter((o) => {
    if (o.feature === "split-payments") return !!answers.needsMarketplace || deriveSegment(answers) === "marketplace";
    if (o.priority === "recurring-billing") return answers.salesChannel !== "In person only";
    return true;
  });

/**
 * Drop answers that no longer fit after an earlier answer changes (someone goes
 * back and switches from online to in person, say), so the business and
 * problem questions never keep a choice they no longer offer.
 */
export const pruneAnswers = (answers: QuizAnswers): QuizAnswers => {
  let next = answers;
  if (next.businessModel && !businessModelOptionsFor(next.salesChannel).some((o) => o.label === next.businessModel)) {
    next = { ...next, businessModel: "", platform: "", businessType: "", needsMarketplace: false };
  }
  const allowed = new Set(challengeOptionsFor(next).map((o) => o.label));
  const challenges = next.challenges ?? [];
  if (challenges.some((c) => !allowed.has(c))) {
    next = { ...next, challenges: challenges.filter((c) => allowed.has(c)) };
  }
  return next;
};

/**
 * Loose check for the optional website step: a bare domain is enough
 * ("acme.com"), with or without a scheme or path.
 */
export const isPlausibleWebsite = (value: string): boolean => {
  const v = value.trim();
  if (!v || v.length > 200 || /\s/.test(v)) return false;
  return /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/.*)?$/i.test(v);
};

/** "Acme.com/" → "https://acme.com", so the team gets a link that opens. */
export const normalizeWebsite = (value: string): string => {
  const v = value.trim().replace(/\/+$/, "");
  if (!v) return "";
  return /^https?:\/\//i.test(v) ? v : `https://${v.toLowerCase()}`;
};

/**
 * The US assessment: an optional website step, then five questions. Location
 * is no longer asked; every assessment is treated as a US business (owner
 * decision, 2026-10-29). The business and problem options depend on the
 * earlier answers.
 */
export const getQuestions = (answers: QuizAnswers): Question[] => [
  {
    id: "businessWebsite",
    question: "What's your business website?",
    subtext: "This helps our matching algorithm understand your business better.",
    type: "website",
  },
  {
    id: "salesChannel",
    question: "How do you take payments?",
    subtext: "",
    options: [...SALES_CHANNEL_OPTIONS],
  },
  {
    id: "businessModel",
    question: "What best describes your business?",
    subtext: "This tells us which processors are built for a business like yours.",
    options: businessModelOptionsFor(answers.salesChannel).map((o) => o.label),
  },
  {
    id: "industry",
    question: "What industry are you in?",
    subtext: "Industry is the biggest factor in which providers will accept your application.",
    type: "dropdown",
    dropdownOptions: INDUSTRY_OPTIONS,
  },
  {
    id: "monthlyVolume",
    question: "How much do you process in card payments each month?",
    subtext: "A rough figure is fine.",
    options: VOLUME_OPTIONS,
  },
  {
    id: "challenges",
    question: "What's the main problem you want to fix?",
    subtext: "Select up to 2.",
    multiSelect: true,
    maxSelect: 2,
    options: challengeOptionsFor(answers).map((o) => o.label),
  },
];

/**
 * Get the total number of questions based on current answers
 */
export const getQuestionCount = (answers: QuizAnswers): number => {
  return getQuestions(answers).length;
};
