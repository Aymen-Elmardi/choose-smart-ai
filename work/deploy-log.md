# Deploy log

## Site files

### PayPal money on hold: contents list, CTA, sources (prepared and merged 2026-12-24)

DEPLOY paypal-article-tidy | 2026-12-24 | commit: see the PR merge commit
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/paypal-money-on-hold
What changed:
- /insights/paypal-money-on-hold: "Jump to what you need" is now "Table of contents", one bulleted list in page order. Section IDs unchanged.
- The CTA after the release steps is a compact card with the homepage button style. Copy, link and cta_click placement (after_release_steps) unchanged.
- "Sources and references" section and its last-checked line removed (owner request).
- Checked before merge: tsc, eslint and next build pass; contents links, CTA and layout tested in Chrome at 320 to 1440 px.

### Homepage and navigation updates (prepared and merged 2026-12-24)

DEPLOY homepage-nav-updates | 2026-12-24 | commit: see the PR merge commit
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/
What changed:
- / title, meta description, hero subtext and the three "Where are you right now?" cards, from ChosePayments-homepage-brief.md. H1, canonical, structured data and social share text unchanged. The hero has one CTA (/assessment).
- / background is solid white: gradient, noise, cursor glow and hero grid removed.
- Processor strip: exact-width loop, Pause/Play button, hover pause, names readable under reduced motion.
- Header on all pages: links and actions in a pill beside the logo, opaque white row. "How it works" and "Find my processor" removed from the nav; the actions are Write to us (/contact) and Book a call.
- Nav links to /#why and /#use-cases now reach their section from other pages.
- Checked before merge: tsc, eslint and next build pass; 380 browser checks in Chrome at 320 to 2560 px; every other built page is unchanged outside the header. Safari, Firefox and physical phones not tested.

### PayPal money on hold: smaller cover for phones (prepared and merged 2026-12-24)

DEPLOY paypal-cover-mobile | 2026-12-24 | commit: see the PR merge commit
URLs to request indexing (full https URLs, one per line):
None. No page text or URLs changed.
What changed:
- /insights/paypal-money-on-hold: the cover has 768px and 1080px WebP versions made from the same JPEG, so phones no longer download the 1672px file. Look, position, alt text, loading priority and og:image are unchanged.
- Local Lighthouse mobile, three runs each: score 85 to 89, LCP 4.36 s to 3.76 s.
- Checked before merge: tsc, eslint and next build pass; the article differs from the live page only in the cover source.

### PayPal money on hold refresh, Phase 1 (prepared and merged 2026-12-24)

DEPLOY paypal-hold-refresh | 2026-12-24 | commit: see the PR merge commit
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/paypal-money-on-hold
What changed:
- /insights/paypal-money-on-hold (same URL): Phase 1 of chosepayments-paypal-hold-optimization.md. Jump links under the quick answer, direct answers in the reasons, duration and release sections, PayPal release steps, five new FAQs (page and FAQPage schema), narrower "eligible payments" wording.
- Two CTAs: after the release steps (/assessment) and at the end of the wrong-fit section (/assessment, /contact), which replaces the old sales paragraph. They use the existing cta_click event with placement after_release_steps or merchant_options.
- New section IDs: reasons, duration, release, merchant-options. The jump links depend on them.
- New image: paypal-backup-payment-processor.webp, plus a 640px version for phones.
- Unchanged: title, meta description, canonical, H1, all H2s and their order, author, publish date, existing images and links. dateModified is 2026-12-24.
- PayPal claims rechecked against its US help pages and User Agreement on 2026-12-24.
- Checked before merge: tsc, eslint and next build pass; built page diffed against the live page; jump links, CTA events and mobile layout tested in a browser; no em or en dashes in the new text.

### Lead tracking gaps: lead source, assessment events, booking script (prepared and merged 2026-12-24)

DEPLOY lead-tracking-gaps | 2026-12-24 | commit: see the PR merge commit
URLs to request indexing (full https URLs, one per line):
None. No page text or URLs changed, apart from a new error message on /recommendation.
What changed:
- Assessment and contact leads carry the traffic source, landing page and referrer (src/lib/leadAttribution.ts). Both lead emails show them; assessment leads also store them in assessment_leads.answers.attribution. Contact leads store the landing page and previous page as before, and the source and referrer are in the email only.
- Contact form: a second message in the same visit keeps its landing page, and a landing URL over 500 characters no longer blocks the form.
- /recommendation: a failed submit (email form or onboarding form) shows an error and keeps the form, instead of the thank-you screen.
- submit-assessment returns 502 when the lead was neither stored nor emailed to the lead inbox, so assessment_complete is not counted.
- assessment_start fires on the first answer (or skipping the website step), not on page load. Counts drop from this date.
- booking-confirmed.gs matches "Quick 30 minute payments call" as well as the old 15-minute title.
- Checked before merge: tsc, eslint, next build and deno check pass; both forms run in a browser against a mock backend with GA blocked; both functions run with a mocked database and Resend.
Order: deploy submit-assessment and send-contact-email first, then merge. The new functions accept the old site's requests.
Owner actions after merge:
- Install or update the booking script (scripts/google-apps-script/README.md); star booking_confirmed in GA4 and unstar booking_open once bookings arrive.
- Set the GA4 Internal Traffic filter to Active after checking the IP rule.

### Menu drawer above the header (prepared and merged 2026-12-21)

DEPLOY menu-drawer-above-header | 2026-12-21 | commit: see the PR merge commit
URLs to request indexing (full https URLs, one per line):
None. Layout fix only; no page text or URLs changed.
What changed:
- The slide-out menu (below 900px wide) and its backdrop now sit above the fixed site header (z-index 200 vs 100). Before, the header's "Book a call" button and menu icon showed on top of the open menu, seen on /documents.
- The menu has a hidden "Menu" title for screen readers, which clears the Radix DialogTitle console error.
- Checked before merge: tsc and eslint pass; menu opened at 880px on /documents in next dev covers the header.

### Switch payment provider rewrite (prepared and merged 2026-12-14)

DEPLOY switch-payment-provider | 2026-12-14 | commit: see the PR merge commit
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/switch-payment-provider
What changed:
- /switch-payment-provider (same URL): rewritten as a sales page per switch-payment-provider-instructions.md. New title, meta, OG and Twitter tags, H1, byline (published 14/12/2026), body, cover and two charts. Old body, HowTo schema and "Take the quiz" block removed.
- The page now uses the insight article template (InsightsArticleLayout), because the old template could not show a byline, cover, tables, images or FAQ. Breadcrumb: Insights > Fees & Costs > Switch Payment Processors.
- Schema: the brief's Article, FAQPage and BreadcrumbList (datePublished 2026-12-14).
- Cover: the supplied "Cool Cat Payment Switch.png", saved as switch-payment-provider-cover.webp/.jpg; alt text describes that image (owner decision), not the golden retriever in the brief. Charts: WebP made from the supplied PNGs.
- One linking sentence before the FAQ on /insights/credit-card-processing-fees-small-business, /insights/square-alternatives and /insights/high-risk-merchant-account-providers.
- The page is in no listing, so no listing card was added.
- Checked before merge: tsc, eslint and next build pass; word-for-word diff against Part 3; booking link sends cta_click (cta_type "call") and booking_open, as the nav link does (calendar_click is no longer sent site-wide); Rich Results Test valid for Article and Breadcrumbs, no errors; sitemap still lists the URL; no em or en dashes in the new text.

### Clover pricing refresh (prepared and merged 2026-12-12)

DEPLOY clover-pricing-refresh | 2026-12-12 | commit: see the PR merge commit
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/fiserv-clover-pricing-explained
What changed:
- /insights/fiserv-clover-pricing-explained (same URL): new title, meta, OG and Twitter tags, H1, byline, body, cover and two charts, per clover-pricing-refresh-instructions.md. Old UK, SumUp, reseller-programme sections and old prices removed.
- Schema: the brief's Article, FAQPage and BreadcrumbList replace the old blocks (layout Article schema off for this page). dateModified 2026-11-25.
- /insights and /insights/fees listing cards: new title and summary for this article.
- Images: supplied as PNG only; WebP made from them with cwebp (same file names), JPEG fallback for the cover, PNG fallback for the charts.
- The book a free call link copies the navigation's "Book a call" attributes. Since 2026-12-08 that sends cta_click (cta_type "call") and booking_open; calendar_click is no longer sent site-wide.
- Checked before merge: tsc, eslint and next build pass; word-for-word diff of the built page against Part 3; Rich Results Test valid for Article and Breadcrumbs, no errors (4 optional warnings: dates have no time zone, format as given in the brief); FAQPage 0 errors in the Schema.org validator (Google shows FAQ rich results only for government and health sites); sitemap still lists the URL; no em or en dashes in the new text.

### Assessment logic: in-store path, high-risk matching, safer fallback (prepared 2026-12-08)

DEPLOY assessment-logic | merged: pending | commit: pending (fill in the merge commit after merge)
URLs to check after deploy (no indexing request needed):
https://chosepayments.com/assessment
What changed:
- Question 2 depends on question 1. In person only: shop/café/restaurant, service business, market stall, several locations. Online only: the four online options plus "Services billed online". Both: online options, shop, service business, several locations. Switching an earlier answer clears a later one that no longer fits.
- Question 5 hides "Paying out sellers" unless the business is a marketplace, and "Failed recurring payments" for in-person-only businesses.
- New segment "in-store" (In-Store & Card Machines): shops, services and stalls are sent to the engine as "Physical business", not "Online business". New results headline and intro for it on the site and in the results email.
- Segment order: high-risk industry before Shopify; the business answer before the industry dropdown.
- Engine: for the eight high-risk industries, only providers on record as accepting the industry or high-risk specialists survive. The fallback drops only the marketplace and subscription extras, never in-person, region, industry or minimum volume; when nothing fits the lead gets the manual-review email (gambling start-ups and most crypto, about 4% of answer paths). Square, Helcim, Stax, Payline Data and Elavon score as in-store fits.
- "Just getting started" is sent as usd-start (was the GBP key). Phone tap highlight no longer sticks to the next question's options; radio circles no longer shrink on wrapped labels.
- Checked before merge: tsc, eslint, next build and deno check pass; all 52,440 answer paths run through the quiz code and the engine with no in-person business shown an online-only provider, no high-risk industry shown a provider without a record of accepting it, and no provider below its minimum volume; the in-store path walked on a 375px screen against a mock backend.
Order: deploy the Supabase functions first (supabase functions deploy submit-assessment, then supabase functions deploy quiz-recommendation), then merge the site PR. The GitHub deploy does not push functions. The new functions handle the old quiz's answers the same way, so the live site keeps working in between; merging the site first would send "in-store" to the old function, which files it as "General" until the functions are deployed.

### GA4 tracking gaps, Consent Mode, Gojiberry removed (prepared and merged 2026-12-08)

DEPLOY ga4-tracking-gaps | 2026-12-08 | commit f3b46c4 (PR #57)
URLs to check after deploy (no indexing request needed; the only visible changes are the cookie banner text and the privacy policy):
https://chosepayments.com/privacy
What changed:
- New GA4 events: newsletter_signup (footer), statement_upload and statement_analysis_complete (/statement-review), form_error with form_id and error_type on the assessment, contact, statement review and newsletter forms.
- cta_click now also fires for links to /assessment (cta_type "assessment"). calendar_click is no longer sent: a booking click sends booking_open + cta_click (cta_type "call").
- contact_submit: parameter page_path renamed to previous_page.
- Google Consent Mode v2 in app/layout.tsx: analytics_storage denied by default for the UK, EU/EEA and Switzerland, granted elsewhere; a saved banner choice is replayed on every load and sent as an update on click. Clarity is loaded from CookieConsent.tsx: after Accept in European time zones, otherwise unless the visitor rejects.
- Gojiberry removed from every page and from /privacy. Banner text is now general: "We use cookies to understand how our site is used and to improve it. You can accept or reject optional cookies." /privacy gains an Analytics paragraph; Last Updated December 8, 2026.
- Checked before merge: tsc, eslint and next build pass; every event checked in a browser against a mock backend (no real form, email or GA hit).
Owner actions after merge (GA4 Admin, see the audit doc):
- Unstar cta_click, calendar_click, assessment_start and purchase as key events; keep booking_open until booking_confirmed works.
- Register custom dimensions: cta_type, placement, form_id, market, previous_page, error_type, file_type, verdict.
- Event data retention to 14 months; set the Internal Traffic filter to Active.
- Optional: cancel Gojiberry and remove the domains there.
Expect: GA users from the UK and EU (8% of users, 10 Nov to 7 Dec 2026) fall to those who click Accept.

### llms.txt: Stripe Connect alternatives and PayPal money on hold (prepared and merged 2026-11-25)

DEPLOY llms-txt-new-articles | 2026-11-25 | commit 38cb980
URLs to check after deploy (not a page, no indexing request needed):
https://chosepayments.com/llms.txt
What changed:
- public/llms.txt: two lines added in the existing format, nothing else changed. "Stripe Connect alternatives for US marketplaces" (/stripe-alternatives-marketplace) under Choosing a payment processor, after Stripe alternatives. "PayPal money on hold" (/insights/paypal-money-on-hold) under Account problems, after Funds on hold. Both URLs returned 200 on 2026-11-25. The file now lists 48 links.
- Fifth production deploy on 2026-11-25 (after 050c958, 22986d4, e7d25aa and 6fd9893).
Next deploy not before: 2026-11-27.

### llms.txt (prepared 2026-11-23)

DEPLOY llms-txt | 2026-11-23 | commit 2f1c3a0
URLs to check after deploy (not a page, no indexing request needed):
https://chosepayments.com/llms.txt
What changed:
- public/llms.txt: new file in the llmstxt.org format (H1, summary, sections of links with one-line descriptions). Fixes the "Llms.txt not found" (404) issue in the site audit.
- Lists 46 pages, US-focused: start pages, choosing a processor, fees, comparisons, account problems, high risk, how payments work. Every link returned 200 on 2026-11-23. Redirected, UK-only and pending-deletion pages are left out.
- Hand-maintained: add new US articles here when they go live.

## Article fixes

### high-risk-ecommerce-payment-processing retarget (prepared and merged 2026-11-28)

DEPLOY high-risk-merchant-account-retarget | 2026-11-28 | commit 1126940
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/high-risk-ecommerce-payment-processing
What changed (owner brief high-risk-merchant-account-instructions.md, copied word for word):
- Guide retargeted to "high risk merchant account". URL and canonical unchanged. Title "High Risk Merchant Account (2026): Costs, Approval, Reserves" (60 characters), new meta description, Open Graph and Twitter title and description match. H1 "High-Risk Merchant Account: How Approval, Reserves and Costs Work in 2026".
- Two H2s renamed, ids kept, "In this guide" labels updated (owner brief gave no wording for the labels). Quick answer and first-section opening sentences replaced. Cover alt text changed, image file unchanged (it still reads "High-Risk Ecommerce Payments").
- "Updated: November 28, 2026" line under the byline, italic as the brief asks (the byline itself is not italic).
- New blocks: pros and cons, how to choose a provider (six questions), "Is instant approval real?" with a text link to /assessment, a text link to /contact in the frozen section, two FAQs (12 in total, visible and schema match).
- New chart public/insights/high-risk-merchant-account-reserve (1600 x 820, lazy-loaded). Only the PNG was supplied; the WebP was made from it (lossless) and the PNG is the fallback.
- Article schema: headline, description and dateModified 2026-11-28 (datePublished stays 2026-10-30). Breadcrumb name "High-Risk Merchant Account".
- Part 7 links to the guide added on rejected-by-stripe-or-square, chargeback-thresholds-high-risk-processors and why-some-businesses-never-get-approved (not worth an indexing request). 7.1 and 7.3 skipped: those pages were redirected to the guide the same day (M2a and M2c).
- Not changed: listing cards and llms.txt still use the old guide title; the brief says to change nothing else.
- Not run: Google's Rich Results Test (needs the live URL). JSON-LD parsed cleanly in the build.

### checkout-com-fees-explained (prepared 2026-11-24)

DEPLOY checkout-com-fees-text | merged: pending | commit: pending (fill in the merge commit after merge)
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/checkout-com-fees-explained
What changed (owner brief checkout-com-fees-fixes.md, five changes, copied word for word):
- Title "Checkout.com Fees (2026): Real Costs, FX Fee and Hidden Charges" and a 152-character meta description; Open Graph title and description match. H1 unchanged.
- "International and Multi-Currency Fees": the sentence saying currency conversion is not a separate line item is replaced with the published 1.99% standard FX fee (linked to Checkout.com's docs).
- "Why Checkout.com Can Feel Expensive Early": one sentence added with a text link to /assessment.
- New "Checkout.com Fees for US Businesses" section after the pricing ranges note, before the volume example (owner chose this position). Links to Checkout.com's interchange blog post, /insights/what-does-stripe-charge-us-businesses and /assessment.
- Not changed: the InsightsArticleLayout description prop (likely feeds the Article schema) still has the old text; the brief says not to touch schema.

## New articles

### sales-increase (prepared 2026-12-18, merged 2026-12-19)

DEPLOY sales-increase | 2026-12-19 | PR #68, merge commit 5ed664e
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/sales-increase
What changed:
- /insights/sales-increase: the short Lovable-era page (about 150 words, UK links) is replaced at the same URL by a full US guide (owner brief sales-increase.md, copy word for word, author Aymen Elmardi - Payments Expert). Title "Why sales growth triggers a payment processor document request" (62 characters; the brief says 59), 144-character meta description (the brief says 155), Open Graph and Twitter match. Article + FAQPage (5 questions) + BreadcrumbList JSON-LD as supplied; the brief's image and logo URLs point at the files this site serves instead. Breadcrumb category Payment Risk -> Compliance (the brief's articleSection and the page's existing /insights category).
- Images: hero (also og:image and Twitter image, fetched first), threshold, timeline and checklist figures. Supplied as 2400 x 1350 PNGs; resized to 1600 x 900, WebP on the page, PNG fallback. Two alt texts changed to describe the real images: the threshold graphic is a bar, not a gauge, and the timeline alt no longer says "resolution typically within a few business days" (the image says the timeline varies by provider).
- Not published from the brief: its SEO metadata, schema and image-suggestion notes, and the closing "Content powered by SearchFit.ai" line. The proof of business activity link is internal; the closing CTA links to /contact.
- Listings: /insights card and /insights/guides card use the new H1 and description. public/llms.txt: one line under Account problems, after "Proof of business activity".
- Byline in the house format ("Author: Aymen Elmardi - Payments Expert", "Published date: 17/12/2026"); the brief's date, not the go-live date.
- Post-deploy checks (2026-12-19): Deploy to Production run passed. Live page 200 with the new title, H1 and canonical, no noindex; BreadcrumbList, Article and FAQPage JSON-LD present; all four WebP images 200; listed in sitemap.xml, llms.txt and /insights. Not run: Rich Results Test.
Published date: 2026-12-17 (brief). Update PUBLISHED and the byline in src/views/insights/SalesIncrease.tsx if needed.
Next deploy not before: 2026-12-20.
Watch for 14 days: "payment processor asking for more documents" and "merchant account review after sales increase" queries.

### proof-of-business-activity (prepared and merged 2026-12-18)

DEPLOY proof-of-business-activity | 2026-12-18 | PR #67, merge commit 27f530e
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/proof-of-business-activity
What changed:
- /insights/proof-of-business-activity: the short Lovable-era page (about 100 words, HowTo schema, UK sources) is replaced at the same URL by a full US guide (owner brief proof-of-business-activity.md, copy word for word, author Aymen Elmardi - Payments Expert). Title "Proof of business activity: what it means, how to provide it" (60 characters), 154-character meta description, Open Graph and Twitter match. Article + FAQPage (5 questions) + BreadcrumbList JSON-LD as supplied; the brief's image and logo URLs (/images/..., /logo.png) point at the files this site serves instead. Breadcrumb category Guides -> Compliance (the brief's articleSection and the page's existing /insights category).
- Images: hero (also og:image and Twitter image, fetched first) and three figures. Supplied as 2400 x 1350 PNGs; resized to 1600 x 900, WebP on the page, PNG fallback.
- Not published from the brief: its SEO metadata, schema and image-suggestion notes, and the closing "Content powered by SearchFit.ai" line. The closing CTA links to /contact.
- Listings: /insights card, compliance featured card, /insights/guides card and the concept cluster now use the new H1 and description. public/llms.txt: one line under Account problems, after "What to do when a provider asks for documents".
- Byline in the house format ("Author: Aymen Elmardi - Payments Expert", "Published date: 17/12/2026"); the brief's date, not the go-live date.
- Post-deploy checks (2026-12-18): Deploy to Production run passed. Live page 200 with the new title, H1 and canonical, no noindex; BreadcrumbList, Article and FAQPage JSON-LD present; all four WebP images 200; listed in sitemap.xml, llms.txt and /insights. Not run: Rich Results Test.
Published date: 2026-12-17 (brief). Update PUBLISHED and the byline in src/views/insights/ProofOfBusinessActivity.tsx if needed.
Next deploy not before: 2026-12-19.
Watch for 14 days: "proof of business activity" and "what is proof of business activity" queries; the old page's baseline is in work/baseline-onpage.csv.

### square-alternatives (prepared and merged 2026-12-03)

DEPLOY square-alternatives | 2026-12-03 | PR (merge commit: see the PR)
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/square-alternatives
https://chosepayments.com/insights/square-fees-explained
What changed:
- /insights/square-alternatives: new US comparison of six Square alternatives (owner brief square-alternatives-instructions.md, copy word for word, author Madalsa Bhat - Growth Expert). Article + FAQPage + BreadcrumbList JSON-LD as supplied, cover image (also og:image and Twitter image) and two charts (cover WebP made from the supplied PNG, JPEG fallback; chart WebPs as supplied, PNG fallbacks made from them), in the sitemap. The layout's assessment CTA box is off (brief: no boxes); "book a free call" uses BOOKING_URL with the header's attributes (data-cta="call"), so calendar_click fires (checked locally).
- /insights lists it under Fees & Costs, the Square fees article's category (insightsArticles, path /insights/square-alternatives).
- Part 6: one new paragraph after the Quick answer paragraph (first paragraph of the article body) of /insights/square-fees-explained. Nothing else changed on that page.
- Owner decisions (same as the last two articles): the supplied cover is a ginger cat in sunglasses and a green hoodie, not the golden retriever the brief's alt text describes, so the alt text describes the actual image; no cover on the /insights card (cards have no image slot).
- Post-deploy checks (2026-12-03): Deploy to Production run passed (PR #54). Live page 200 with the cover loaded; images, sitemap entry, /insights listing and the Part 6 sentence live. Rich Results Test on the live URL: 3 valid items (Article, Breadcrumbs, Organisation), no errors; Article has non-critical issues only. FAQPage is not listed by that test for this site, so checked on validator.schema.org: BreadcrumbList, Article, WebSite and FAQPage, 0 errors and 0 warnings.
Published date: 2026-12-03 (go-live). Update PUBLISHED and the byline in src/views/insights/SquareAlternatives.tsx if needed.
Next deploy not before: 2026-12-04.
Watch for 14 days: "square alternatives", "alternatives to square" and "alternative to square" queries for /insights/square-alternatives.

### high-risk-merchant-account-providers (prepared and merged 2026-12-02)

DEPLOY high-risk-merchant-account-providers | 2026-12-02 | PR (merge commit: see the PR)
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/high-risk-merchant-account-providers
https://chosepayments.com/high-risk-ecommerce-payment-processing
What changed:
- /insights/high-risk-merchant-account-providers: new US comparison of six high-risk providers (owner brief high-risk-merchant-account-providers-instructions.md, copy word for word, author Madalsa Bhat - Growth Expert). Article + FAQPage + BreadcrumbList JSON-LD as supplied, cover image (also og:image and Twitter image) and one chart (cover WebP made from the supplied PNG; chart WebP as supplied, PNG fallback made from it), in the sitemap. The layout's assessment CTA box is off (brief: no boxes); "book a free call" uses BOOKING_URL with the header's attributes (data-cta="call"), so calendar_click fires (checked locally).
- /insights lists it under Provider Fit Guides, the high-risk guide's category (insightsArticles, path /insights/high-risk-merchant-account-providers).
- Part 6: one new paragraph after the Quick answer paragraph (first paragraph of the article body) of /high-risk-ecommerce-payment-processing. Nothing else changed on that page.
- Owner decisions (same as the credit card processing fees article): the supplied cover is a ginger cat detective, not the golden retriever the brief's alt text describes, so the alt text describes the actual image; no cover on the /insights card (cards have no image slot).
- Post-deploy checks (2026-12-02): Deploy to Production run passed. Live page 200 with the cover loaded; images, sitemap entry, /insights listing and the Part 6 sentence live. Rich Results Test on the live URL: no errors; Article, BreadcrumbList and Organization valid; 4 optional warnings, all on datePublished/dateModified (date only, no time or time zone, the YYYY-MM-DD format the brief set). FAQPage is not listed by that test for this site, so checked on validator.schema.org: BreadcrumbList, Article, WebSite and FAQPage, 0 errors and 0 warnings.
Published date: 2026-12-02 (go-live). Update PUBLISHED and the byline in src/views/insights/HighRiskMerchantAccountProviders.tsx if needed.
Next deploy not before: 2026-12-03. This was the third production deploy on 2026-12-02 (the brief asked for it to be published right away).
Watch for 14 days: "high risk merchant account providers", "high risk merchant account provider" and "high risk merchant account providers in usa" queries for /insights/high-risk-merchant-account-providers.

### credit-card-processing-fees-small-business (prepared and merged 2026-12-02)

DEPLOY credit-card-processing-fees-small-business | 2026-12-02 | PR (merge commit: see the PR)
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/credit-card-processing-fees-small-business
https://chosepayments.com/insights/hidden-payment-processor-fees
https://chosepayments.com/insights/crisis/effective-rate-hidden-fees-credit-card-processing
What changed:
- /insights/credit-card-processing-fees-small-business: new US guide (owner brief credit-card-processing-fees-small-business-instructions.md, copy word for word, author Madalsa Bhat - Growth Expert). Article + FAQPage + BreadcrumbList JSON-LD as supplied, cover image (also og:image and Twitter image) and two charts (WebP made from the supplied PNGs, PNG/JPEG fallback), in the sitemap. The layout's assessment CTA box is off (brief: no boxes); "book a free call" uses BOOKING_URL with the header's attributes (data-cta="call"), so calendar_click fires (checked locally).
- /insights lists it under Fees & Costs (insightsArticles, path /insights/credit-card-processing-fees-small-business).
- Part 6: one new paragraph after the first paragraph of /insights/hidden-payment-processor-fees and of /insights/crisis/effective-rate-hidden-fees-credit-card-processing. Nothing else changed on either page.
- Owner decisions: the supplied cover is a ginger cat in sunglasses, not the golden retriever the brief's alt text describes, so the alt text describes the actual image; no cover on the /insights card (cards have no image slot).
- Post-deploy checks (2026-12-02): Deploy to Production run passed. Live page 200 with the cover loaded; images, sitemap entry, /insights listing and both Part 6 sentences live. Rich Results Test on the live URL: no errors; Article, BreadcrumbList and Organization valid; 4 optional warnings, all on datePublished/dateModified (date only, no time or time zone, the YYYY-MM-DD format the brief set). FAQPage is not listed by that test for this site, so checked on validator.schema.org: BreadcrumbList, Article, WebSite and FAQPage, 0 errors and 0 warnings.
Published date: 2026-12-02 (go-live). Update PUBLISHED and the byline in src/views/insights/CreditCardProcessingFeesSmallBusiness.tsx if needed.
Next deploy not before: 2026-12-03.
Watch for 14 days: "credit card processing fees small business", "credit card processing fees" and "credit card processing fee" queries for /insights/credit-card-processing-fees-small-business.

### what-is-a-merchant-account (prepared and merged 2026-11-25)

DEPLOY what-is-a-merchant-account | 2026-11-25 | PR #48 (merge commit: see the PR)
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/what-is-a-merchant-account
https://chosepayments.com/insights/third-party-payment-processors
https://chosepayments.com/insights/what-is-an-acquirer
What changed:
- /insights/what-is-a-merchant-account: new US explainer (owner brief what-is-a-merchant-account-instructions.md, copy word for word). Article + FAQPage + BreadcrumbList JSON-LD (3 items, as supplied), cover image (also og:image and Twitter image) and two diagrams (WebP made from the supplied PNGs), in the sitemap. The layout's assessment CTA box is off (brief: no boxes); CTAs are text links to /assessment and /contact, and "book a free call" uses BOOKING_URL with the header's attributes (data-cta="call", data-placement="end"), so calendar_click fires and the booking panel opens.
- /insights lists it under Explainers (insightsArticles, path /insights/what-is-a-merchant-account).
- Part 6: one new paragraph linking to it at the end of "Third-Party Processing vs a Direct Merchant Account" and at the end of "What an acquirer actually does". Nothing else changed on either page.
- Owner decisions: author Aymen Elmardi (Payments Expert) instead of Madalsa Bhat (Growth Expert), in the byline and schema; no cover on the /insights card (cards have no image slot); cover is the supplied "Friendly Dog Explains Merchant Accounts" image, with alt text matching it.
- Open: byline and sources dates are day first ("25/11/2026") as the brief wrote them. Not added to public/llms.txt. Rich Results Test to run on the live URL.
Published date: 2026-11-25 (go-live). Update PUBLISHED and the byline in src/views/insights/WhatIsAMerchantAccount.tsx if needed.
Next deploy not before: 2026-11-27. This was the seventh production deploy on 2026-11-25 (the brief asked for it to be published right away).
Watch for 14 days: "merchant account", "what is a merchant account" and "merchant account providers" queries for /insights/what-is-a-merchant-account.

### paypal-money-on-hold (prepared and merged 2026-11-25)

DEPLOY paypal-money-on-hold | 2026-11-25 | commit e7d25aa
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/paypal-money-on-hold
https://chosepayments.com/insights/crisis/funds-on-hold-rolling-reserve-payment-processor
https://chosepayments.com/insights/comparisons/stripe-vs-paypal
What changed:
- /insights/paypal-money-on-hold: new US article (owner brief paypal-money-on-hold-instructions.md, copy word for word). Article + FAQPage + BreadcrumbList JSON-LD (3 items, as supplied), cover image and two charts (WebP made from the supplied PNGs), in the sitemap. The layout's assessment CTA box is off (brief: no boxes); CTAs are text links to /assessment and /contact.
- /insights lists it under Crisis Intervention (insightsArticles, path /insights/paypal-money-on-hold). Not on /us/insights (no global flag).
- Part 6: one new paragraph linking to it at the end of "What to do immediately if your funds are held" on the funds on hold article, and one before the FAQ on Stripe vs PayPal. Nothing else changed on either page.
- Owner decisions: author Aymen Elmardi (Payments Expert) instead of Madalsa Bhat (Growth Expert), in the byline and schema; cover image as og:image and Twitter image and first in the schema image list, instead of the types chart.
- Open: the byline date is "Published date: 25/11/2026" as the brief wrote it (day first, unlike the rest of the site). Schema author url is /about, which does not name an author. Rich Results Test to run on the live URL.
- Added to public/llms.txt in 38cb980 (llms-txt-new-articles).
Published date: 2026-11-25 (go-live). Update PUBLISHED and the byline in src/views/insights/PayPalMoneyOnHold.tsx if needed.
Next deploy not before: 1 to 2 days after the merge date. This was the third production deploy on 2026-11-25.
Watch for 14 days: "paypal money on hold", "paypal holding money" and "how long can paypal hold funds" queries for /insights/paypal-money-on-hold.

### stripe-alternatives-marketplace (prepared and merged 2026-11-25)

DEPLOY stripe-connect-alternatives | 2026-11-25 | commit 050c958
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/stripe-alternatives-marketplace
https://chosepayments.com/insights/stripe-alternatives
What changed:
- /stripe-alternatives-marketplace: the old 311-word page is replaced by the US article "Stripe Connect Alternatives for US Marketplaces: What They Cost and Who Each Fits" (owner brief, copy word for word). Same URL, still in the sitemap. Moved to InsightsArticleLayout (Guides): Article + FAQPage + Breadcrumb JSON-LD, cover image (also og:image and schema image) and two charts with captions (WebP made from the supplied PNGs). The layout's assessment CTA box is off (brief: no CTA boxes); CTAs are text links to /assessment and /contact.
- /insights lists it under Guides (insightsArticles, path /stripe-alternatives-marketplace). /insights/stripe-alternatives gets one sentence linking to it in the Helcim section.
- Owner decisions: author Aymen Elmardi, unlinked (no /authors pages exist); cover image as hero, og:image and schema image instead of Image 1.
- Open: the cover image text says "for US Ecommerce" while the article is about marketplaces. Share/like buttons and concept links are off (ArticleActions builds /insights/<slug> URLs). supabase/functions/prerender/index.ts and docs/cloudflare-worker.js still hold the old title and description.
- Added to public/llms.txt in 38cb980 (llms-txt-new-articles).
Published date: 2026-11-25 (go-live). Update PUBLISHED and PUBLISHED_DISPLAY in src/views/StripeAlternatives.tsx if needed.
Next deploy not before: 1 to 2 days after the merge date.
Watch for 14 days: "stripe connect alternatives" and "alternatives to stripe connect" queries for /stripe-alternatives-marketplace.

### what-does-stripe-charge-us-businesses (prepared 2026-11-21)

DEPLOY new-article-stripe-fees-us | 2026-11-21 | commit 0f1ade9
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/what-does-stripe-charge-us-businesses
https://chosepayments.com/insights
What changed:
- /insights/what-does-stripe-charge-us-businesses: new US article (owner brief), Article + FAQPage + Breadcrumb JSON-LD, six images (WebP made from the supplied PNGs), in the sitemap. The layout's auto assessment CTA box is off on this page (brief: no CTA boxes). "write to us" uses the tracked data-cta link.
- /insights lists it under Fees & Costs (insightsArticles). Not on the hand-picked /insights/fees hub. /insights/stripe-fees-explained (UK) untouched and not linked.
- Open: author url left out of the schema (no /authors pages exist); captions left out (no caption style on the site).
Published date: 2026-11-21 (go-live). Update PUBLISHED in src/views/insights/StripeFeesUS.tsx if it merges later.
Watch for 14 days: "stripe fees", "stripe pricing", "stripe international fees" queries moving to the new URL.

### funds-on-hold-rolling-reserve-payment-processor (prepared and merged 2026-11-20)

DEPLOY new-article-funds-on-hold | 2026-11-20 | commit f300943
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/crisis/funds-on-hold-rolling-reserve-payment-processor
https://chosepayments.com/insights/crisis
https://chosepayments.com/faq
https://chosepayments.com/insights/marketplace-chicken-and-egg-problem
Redirects added (301):
https://chosepayments.com/insights/what-to-do-when-funds-held -> https://chosepayments.com/insights/crisis/funds-on-hold-rolling-reserve-payment-processor
What changed:
- /insights/crisis/funds-on-hold-rolling-reserve-payment-processor: new article (owner brief, rewrite of the funds held article), Article + FAQPage + Breadcrumb JSON-LD, four images, Stripe reserves page as a source, in the sitemap. The old page's source stays; worker.js does the 301.
- /insights/crisis lists the new article; the /faq "read more" link and the marketplace chicken-and-egg article link point to the new URL; insightsArticles, the crisis cluster list and app/sitemap.ts updated. The old URL is out of both sitemaps. The "Content powered by SearchFit.ai" footer is not on the page.
Published date: 2026-11-20 (go-live). Update PUBLISHED in src/views/insights/crisis/FundsOnHold.tsx if it merges later.
Watch for 14 days: the new URL replacing the old one in Search Console for "funds on hold" and "rolling reserve" queries.

### effective-rate-hidden-fees-credit-card-processing (prepared and merged 2026-11-20)

DEPLOY new-article-effective-rate | 2026-11-20 | commit a4c59a6
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/crisis/effective-rate-hidden-fees-credit-card-processing
https://chosepayments.com/insights/crisis
Redirects added (301):
https://chosepayments.com/insights/crisis/hidden-fee-crisis -> https://chosepayments.com/insights/crisis/effective-rate-hidden-fees-credit-card-processing
What changed:
- /insights/crisis/effective-rate-hidden-fees-credit-card-processing: new article (owner brief, rewrite of the hidden fee crisis article), Article + FAQPage + Breadcrumb JSON-LD, four images, in the sitemap. The old page's source stays; worker.js does the 301.
- /insights/crisis and /merchant-account-problems lists, related-article data and app/sitemap.ts point to the new URL. The old URL is out of both sitemaps.
- The brief's "Real example" heading said 2.6%; its table, both images and the $3,600 figure use 2.70%, so the heading reads 2.7%. The "Content powered by SearchFit.ai" footer is not on the page.
- Not in this deploy (5-page limit; the 301 covers them meanwhile): body links to the old URL in fiserv-payments-platform, adyen-pricing-explained, pricing-models/interchange-plus-plus and crisis/stripe-account-frozen. Done in hidden-fee-links.
Published date: 2026-11-20 (go-live). Update PUBLISHED in src/views/insights/crisis/EffectiveRateHiddenFees.tsx if it merges later.
Watch for 14 days: the new URL replacing the old one in Search Console for "effective rate" and "hidden fees" queries.

### rejected-by-stripe-or-square-high-risk-merchant-account (prepared and merged 2026-11-04)

DEPLOY new-article-rejected-by-stripe-or-square | 2026-11-04 | commit 7198eaa
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/crisis/rejected-by-stripe-or-square-high-risk-merchant-account
Redirects added (301):
https://chosepayments.com/insights/crisis/rejected-high-risk-strategy -> https://chosepayments.com/insights/crisis/rejected-by-stripe-or-square-high-risk-merchant-account
What changed:
- /insights/crisis/rejected-by-stripe-or-square-high-risk-merchant-account: new article (owner brief), Article + FAQPage + Breadcrumb JSON-LD, four images, in the sitemap. It replaces the old rejected-high-risk-strategy page (owner's choice, 2026-11-04). The old page's source stays; worker.js does the 301.
- Every internal link to the old page (/insights/crisis, high-risk e-commerce, provider risk models and Stripe frozen articles, related-article lists) now points to the new URL. The old URL is out of both sitemaps.
- Added one "Book a free 15-minute call" line at the end, since the meta description promises it. The brief's "Content powered by SearchFit.ai" footer is not on the page.
Published date: 2026-11-04 (go-live). Update PUBLISHED in src/views/insights/crisis/RejectedByStripeOrSquare.tsx if it merges later.
Watch for 14 days: the new URL replacing the old one in Search Console for "rejected by stripe or square" queries.

### interchange-plus-vs-blended-pricing (prepared and merged 2026-11-04)

DEPLOY new-article-interchange-plus-vs-blended | 2026-11-04 | commit a0cbb29
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/pricing-models/interchange-plus-vs-blended-pricing
Redirects added (301):
https://chosepayments.com/insights/pricing-models/blended-vs-interchange -> https://chosepayments.com/insights/pricing-models/interchange-plus-vs-blended-pricing
What changed:
- /insights/pricing-models/interchange-plus-vs-blended-pricing: new article (owner brief), Article + FAQPage + Breadcrumb JSON-LD, hero, cost chart and decision flow images, in the sitemap. It replaces the old blended-vs-interchange page (owner's choice, 2026-11-04). The old page's source stays; worker.js does the 301.
- Every internal link to the old page (homepage latest insights, /insights/pricing-models, merchant account problems, Adyen, Fiserv and Square articles, related-article lists) now points to the new URL. The old URL is out of both sitemaps.
- Brief's VAMP wording ("2.2% today, tightening to 1.5% in April 2026") changed to the current 1.5%. The underwriting graphic says the same old wording, so it is not on the page.
Published date: 2026-11-04 (go-live). Update PUBLISHED in src/views/insights/pricing/InterchangePlusVsBlended.tsx if it merges later.
Watch for 14 days: the new URL replacing the old one in Search Console for "blended vs interchange" queries.

### high-risk-ecommerce-payment-processing (prepared and merged 2026-10-30)

DEPLOY new-article-high-risk-ecommerce-hub | 2026-10-30 | commit dd6b468
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/high-risk-ecommerce-payment-processing
What changed:
- /high-risk-ecommerce-payment-processing: new top-level hub (owner brief), Article + FAQPage JSON-LD in one @graph, rendered in the HTML, plus the usual Breadcrumb JSON-LD. Authors Aymen Elmardi and Madalsa Bhat. Cover image from the owner, in the sitemap. One CTA only (the risk analysis block); the layout's assessment CTA and advisory note are off.
- /insights and /insights/provider-fit: new listing card (not worth an indexing request).
Published date: 2026-10-30 (go-live). Update PUBLISHED in src/views/insights/HighRiskEcommercePaymentProcessing.tsx if it merges later.
No redirects yet. M2a (/payment-processors-high-risk-ecommerce), M2b (/best-payment-processors-high-chargebacks) and M2c (/insights/ecommerce/high-risk-to-high-growth) move here later, one at a time, after "GO M2a", "GO M2b" and "GO M2c", once this page is live and returns 200. Done together on 2026-11-28, see M2a, M2b and M2c under Merges.

### stripe-alternatives (prepared and merged 2026-10-29)

DEPLOY new-article-stripe-alternatives | 2026-10-29 | commit 3dd0ea3
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/stripe-alternatives
What changed:
- /insights/stripe-alternatives: new article (owner brief), Article + FAQPage + Breadcrumb JSON-LD, cover image, in the sitemap. Author Aymen Elmardi (owner's answer, 2026-10-29).
- /insights and /insights/fees: new listing card (not worth an indexing request).
Published date: 2026-10-29 (go-live). Update PUBLISHED in src/views/insights/StripeAlternativesGuide.tsx if it merges later.

### square-fees-explained (prepared and merged 2026-10-28)

DEPLOY new-article-square-fees | 2026-10-28 | commit e6e595d
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/square-fees-explained
What changed:
- /insights/square-fees-explained: new article (owner brief), Article + FAQPage + Breadcrumb JSON-LD, cover image, in the sitemap.
- /insights and /insights/fees: new listing card (not worth an indexing request).
Owner asked for this and the small-business article to go live together on 2026-10-28.
Published date: 2026-10-28 (go-live).

### best-payment-processor-for-small-business (prepared 2026-10-27, merged 2026-10-28)

DEPLOY new-article-small-business | 2026-10-28 | commit 1a3dfbc
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/best-payment-processor-for-small-business
What changed:
- /insights/best-payment-processor-for-small-business: new article (owner brief), Article + FAQPage + Breadcrumb JSON-LD, cover image, in the sitemap.
- /insights and /insights/provider-fit: new listing card (not worth an indexing request).
Owner asked for this and the Square fees article to go live together on 2026-10-28 (two deploys the same day).
Published date set to the go-live date, 2026-10-28.
Follow-up once it is live and indexed: merge M3 (/best-payment-provider-small-business -> this URL) after GO M3.

## Homepage

### Interchange++ worked example in dollars (prepared and merged 2026-11-20)

DEPLOY ipp-worked-example-usd | 2026-11-20 | commit 1d49aca
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/pricing-models/interchange-plus-plus
What changed:
- "The Math of Transparency" box: "0.30% + £0.05" and "0.60% + £0.05" now use $0.05. Percentages unchanged (0.30% is the UK credit cap; US credit interchange is higher). UK and EEA sections unchanged.

### Interchange++ blended pricing example in US pricing (prepared and merged 2026-11-20)

DEPLOY ipp-us-example | 2026-11-20 | commit a648507
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/pricing-models/interchange-plus-plus
What changed:
- The blended pricing example "(e.g., 1.75% + 20p)" now reads "(e.g., 2.9% + 30 cents)". The rest of the article (worked example in £, UK and EEA rate tables, FAQ) is still UK-focused and unchanged.

### Links to the old hidden fee crisis page (prepared and merged 2026-11-20)

DEPLOY hidden-fee-links | 2026-11-20 | commit 414f1b2
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/adyen-pricing-explained
https://chosepayments.com/insights/fiserv-payments-platform
https://chosepayments.com/insights/pricing-models/interchange-plus-plus
https://chosepayments.com/insights/crisis/stripe-account-frozen
What changed:
- adyen-pricing-explained and fiserv-payments-platform: links to /insights/crisis/hidden-fee-crisis now go to /insights/crisis/effective-rate-hidden-fees-credit-card-processing (Fiserv's link text is the new article title).
- interchange-plus-plus: the "Blended Pricing" link now goes to /insights/pricing-models/interchange-plus-vs-blended-pricing.
- stripe-account-frozen: the "rolling reserve" link now goes to /insights/rolling-vs-fixed-reserve.

### Assessment time "about 30 seconds" in four articles (prepared and merged 2026-11-20)

DEPLOY assessment-time-articles | 2026-11-20 | commit ed20c44
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/marketplace-payments-guide
https://chosepayments.com/insights/stripe-vs-adyen
https://chosepayments.com/insights/comparisons/stripe-vs-checkout-com
https://chosepayments.com/insights/comparisons/adyen-vs-trustcommerce
What changed:
- The free assessment is described as taking "about 30 seconds" instead of "about a minute", matching the assessment page.

### Chargebacks article: restrict risky payment methods (prepared and merged 2026-11-18)

DEPLOY chargebacks-woocommerce-link | 2026-11-18 | commit b201812
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/chargebacks-what-they-are-and-how-to-avoid-them
What changed:
- "How to Reduce Chargebacks": new item "Restrict risky payment methods at checkout." after "Reduce fraud at checkout", with an outside link to Conditional Payments for WooCommerce (thedotstore.com), opening in a new tab.

### Assessment title tag and meta description (prepared and merged 2026-11-10)

DEPLOY assessment-meta | 2026-11-10 | commit 2db81c0
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/assessment
What changed:
- /assessment: title tag "Which Payment Providers Will Accept Your Business? | ChosePayments" and a meta description matching the new first-page intro. Open Graph text unchanged.

### Assessment first-page text (prepared and merged 2026-11-10)

DEPLOY assessment-intro-copy | 2026-11-10 | commit c0dceaf
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/assessment
What changed:
- /assessment: first-page headline "Find out which payment providers will actually accept your business." and intro "Answer five questions and get matched with providers suited to your business model, processing volume and requirements." Title tag, meta description, questions, logic and tracking unchanged.

### Footer, statement review text (prepared and merged 2026-11-01)

DEPLOY footer-statement-review | 2026-11-01 | commit b10af7d
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/statement-review
What changed:
- Site-wide footer: tagline "Independent payment advisory for US businesses" and newsletter "Get our payments notes" with the homepage body line, on every page with a footer (was homepage only). Includes /insights/stripe-fees-explained (template change).
- /statement-review: title tag and share title "See If You're Overpaying: Free Statement Review | ChosePayments"; "about a minute" now "about 30 seconds to upload"; dashes removed from its copy (owner's choice): rate range "X% to Y%", empty result values show "n/a".
- Organization schema logo unchanged: favicon.png is already the real logo at 512x512.

### Homepage rewrite, US focus (prepared and merged 2026-10-31)

DEPLOY homepage-rewrite | 2026-10-31 | commit 9711692
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/
https://chosepayments.com/assessment
What changed:
- /: new copy in every section (owner's homepage-rewrite-instructions.md), new "How to choose a payment processor" section, 8 new FAQs (FAQPage schema built from the same text), new title, description and OG text, Service JSON-LD. Footer tagline and newsletter text changed on the homepage only.
- /assessment: title tag, meta description, headline and intro line only.
- Site-wide: nav button "Risk analysis" renamed "Find my processor" (same href, desktop and mobile menu). Organization + WebSite JSON-LD in the root layout now uses the US wording (areaServed US). Invisible on the page, including /insights/stripe-fees-explained.
Note: the hero and How-it-works buttons were booking links and now go to /assessment, so homepage calendar_click counts will drop.

## Assessment

### 5-question US assessment (prepared and merged 2026-10-29)

DEPLOY short-us-assessment | 2026-10-29 | commit a7b2ca7 (submit-assessment v2 deployed first, the same day)
Order: deploy the Supabase function submit-assessment first (supabase functions deploy submit-assessment), then merge the site PR. The new function still accepts the old quiz's answers, so the live site keeps working in between.
No indexing request needed (/assessment and /recommendation are not ranking pages).
What changed:
- /assessment: 5 questions (how you take payments, business, industry, monthly volume in $, main problem). No location question: every assessment is US.
- /recommendation: optional "Who processes your payments now?" for the savings estimate.
- Engine: US coverage on Stripe, Stripe Connect, Square, PayPal, Braintree, Adyen, Checkout.com, Worldpay, Elavon, Airwallex, Recurly; Helcim and Stax added (risk appetite TODO(verify)); dollar volume bands; priorities and in-person detection fixed; the low-survivor fallback keeps the region filter.
- Emails: dollar savings (US rates from insights/stripe-alternatives), new answers in the profile and lead email, empty answers skipped. Deploy log also records 189bc10 (cookie banner wording) below.

## Site-wide

### Self-hosted fonts (prepared and merged 2026-12-03)

DEPLOY self-hosted-fonts | 2026-12-03 | commit 9393ed0
No indexing request needed (no visible content change).
What changed:
- app/layout.tsx: Inter and Space Grotesk load with next/font/local from app/fonts instead of next/font/google, so the build no longer fetches Google Fonts. That fetch failed on CI ("An error occurred in `next/font`") and failed the 30-minute call deploy twice on 2026-12-03, as it did once on 2026-10-20.
- app/fonts: inter-latin-var.woff2 and space-grotesk-latin-var.woff2, byte for byte the Latin subset files Google served. Family names stay "Inter" and "Space Grotesk" (Tailwind font-sans and globals.css use them by name). Same hashed file URLs and the same two preloads as before.
- The 8 non-Latin subset files (Greek, Cyrillic, Vietnamese, Latin Extended) are no longer shipped. Every built page was scanned first: no text uses them. Symbols such as ✓ and → are in none of those files, so they render as before.
- Fallback font metrics are now computed from the font files, under 1% different from Google's values (only visible for the moment before the font loads).
- Post-deploy checks (2026-12-03): Deploy to Production run passed on the first attempt with no Google Fonts fetch in the log. Live homepage preloads both files, the CSS points Inter and Space Grotesk at them, both return 200 font/woff2, and the page has no Google Fonts references. Checked locally: headings in Space Grotesk, body in Inter, no requests to Google.
- Fifth production deploy on 2026-12-03 (after 3438abd, 27f60ca, a5564b1 and 5970f69).
Next deploy not before: 2026-12-04.

### Call length 30 minutes (prepared and merged 2026-12-03)

DEPLOY call-length-30-minutes | 2026-12-03 | commits a5564b1 and 5970f69
No indexing request needed (button and call-to-action wording only).
What changed:
- The owner's Google Calendar booking is now a 30-minute call, so every "15-minute call" on the site says 30 minutes.
- a5564b1: booking panel heading (BookingDialog.tsx) now reads "Book a free 30-minute call".
- 5970f69: 28 more files, 50 lines: homepage hero, How it works and final call to action; the shared insight CTA blocks (InsightsCTA, ContactCTASection, InlineAssessmentCTA); /recommendation and the scoring logic page; about 20 articles with their own call button or line. "in about 15 minutes" in the Checkout.com vs PayPal comparison now says 30. The comment in src/lib/booking.ts is updated too. No other wording changed.
- The 5970f69 deploy failed twice on the Google Fonts fetch (not this change) and passed on the third attempt. That led to the self-hosted fonts deploy above.
- Post-deploy checks (2026-12-03): both Deploy to Production runs passed. All 130 live sitemap URLs scanned: none still says 15 minutes, 80 say 30. The live layout script carries the new panel heading (not clicked on the live site, to keep test calendar_click events out of GA4).
- Third and fourth production deploys on 2026-12-03 (after 3438abd and 27f60ca).

### Goji website visitors + cookie banner (prepared and merged 2026-10-29)

DEPLOY goji-visitors | 2026-10-29 | commit 3f3be89
Follow-up (owner, 2026-10-29): banner text made generic (no Gojiberry name) in PR #25, commit 189bc10; the privacy policy still names it.
No indexing request needed (no visible content change apart from the banner, footer link and privacy policy).
What changed:
- Every page: Goji snippet in <head> with its consent stub; Goji only starts after Accept (CookieConsent.tsx). Footer gains a Cookie settings link.
- /privacy: Gojiberry, Microsoft Clarity and Crisp listed; cookie section explains the banner. Last updated 2026-10-29.
GA4 and Clarity are not behind the banner.

## Seasonal

### Halloween 2026 logo (merged 2026-10-28)

DEPLOY halloween-logo | 2026-10-28 | commit 5f3e7ae (PR #21)
No indexing request needed (header logo and tab icons only, on every page).
Revert after 2026-10-31: set SEASONAL_LOGO to null in src/lib/brand.ts.

## Merges (Section 5)

Gated merges, each shipped on its own from main after the owner's "GO M<id>".

### M2a, M2b and M2c (prepared and merged 2026-11-28)

DEPLOY M2a-M2b-M2c | 2026-11-28 | commit e88b0d7
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/high-risk-ecommerce-payment-processing
Redirects added (301):
https://chosepayments.com/payment-processors-high-risk-ecommerce -> https://chosepayments.com/high-risk-ecommerce-payment-processing
https://chosepayments.com/best-payment-processors-high-chargebacks -> https://chosepayments.com/high-risk-ecommerce-payment-processing
https://chosepayments.com/insights/ecommerce/high-risk-to-high-growth -> https://chosepayments.com/high-risk-ecommerce-payment-processing
What changed:
- Owner asked for all three in one deploy on 2026-11-28 ("do all of them"), not one at a time. The hub returned 200 before the change.
- worker.js: three MERGED_PAGES entries, one hop to the hub (checked locally with trailing slash, .html, query string and www). Old page sources stay.
- Cleanup (owner's request, 2026-11-28, separate commit): old page sources deleted (three app/ routes and HighRiskEcommerce, HighChargebackProcessors and HighRiskToHighGrowth views). The build no longer outputs those pages; worker.js still does the 301s.
- No content folded in: the hub (owner brief, 2026-10-30) already covers all three topics. Hub H1, title, meta and copy unchanged.
- All three old URLs out of both sitemaps (built sitemap now 127 URLs) and out of insightsArticles and conceptClusters. The high-chargebacks line is out of llms.txt.
- Featured cards on /insights: provider-fit now shows the hub, ecommerce now shows chargeback thresholds.
- /insights/provider-fit: two old cards removed (the hub card was already there). /insights/ecommerce: high-risk-to-high-growth card replaced by the hub.
- Links to the old pages now point to the hub: chargeback loss recovery, best processor for ecommerce, best processor for small business (two links merged into one sentence) (not worth an indexing request).
Post-deploy checks (2026-11-28): production deploy passed. All three old URLs 301 to the hub in one hop (also with trailing slash and www); hub 200; live sitemap 127 URLs without the old ones; llms.txt without the high-chargebacks line.
Watch for 14 days: the hub picking up the three old URLs' queries in Search Console; propose a revert if combined clicks fall more than 25% with stable impressions.

### M5a (merged 2026-10-20)

DEPLOY M5a | 2026-10-20 | commit 60906ee
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/source-of-funds
Redirects added (301):
https://chosepayments.com/insights/why-payment-providers-ask-for-source-of-funds -> https://chosepayments.com/insights/source-of-funds
What changed:
- /insights/source-of-funds: 7 sections folded in from the old page (H1, title, meta and existing copy unchanged).
- /insights/visa-mastercard-control-card-payments, /insights, /insights/guides, /insights/graph: link or list entry for the old URL updated or removed (not worth an indexing request).
Next deploy not before: 2026-10-21 (1 to 2 days later).
Post-deploy checks (2026-10-20): first production run failed on a transient next/font Google Fonts fetch; re-run passed. Old URL 301 -> target in one hop (also with trailing slash, .html, query string, www); target 200, self canonical, no noindex, new sections live; sitemap 124 URLs without the old one; every other sitemap URL unchanged vs work/baseline-onpage.csv apart from the three list pages.
Watch for 14 days: /insights/source-of-funds clicks and position vs work/baseline-onpage.csv and the GSC baseline; propose a revert if clicks fall more than 25% with stable impressions.

### M5b (GO M5b pre-approved for 2026-10-21; prepared and merged 2026-10-21)

DEPLOY M5b | merged: pending | commit: pending (fill in the merge commit after merge)
URLs to request indexing (full https URLs, one per line):
https://chosepayments.com/insights/rolling-vs-fixed-reserve
Redirects added (301):
https://chosepayments.com/insights/why-providers-impose-reserves -> https://chosepayments.com/insights/rolling-vs-fixed-reserve
What changed:
- /insights/rolling-vs-fixed-reserve (ranking page, additive only): 4 sections folded in from the old page before the closing Key Takeaway; H1, title, meta and existing sections unchanged; "how to negotiate reserves" now jumps to the new section on the page.
- Six articles' links, the /insights/compliance card and the Insights hub list now point to the target or drop the old entry (not worth an indexing request).
Next deploy not before: 1 to 2 days after the merge date.
Watch for 14 days: /insights/rolling-vs-fixed-reserve clicks and position (it ranks around 3.5); propose a revert if clicks fall more than 25% with stable impressions.

One entry per production deploy, in the format from Section 0.5 rule 8 of the fix list.

## Deploy 1 (prepared 2026-10-07, not yet merged)

DEPLOY 1 | merged: pending | commit: pending (fill in the merge commit after merge)
URLs to request indexing (full https URLs, one per line):
None. Every change in this deploy is invisible (GA4 listener, data attributes, hidden form fields, email notification).
What changed: GA4 events cta_click, calendar_click, contact_submit; landing page and previous page on /contact leads; on-page baseline and QA report.
Next deploy not before: 1 to 2 days after the merge date.

Owner actions after merge:
- Run `supabase functions deploy send-contact-email` so the notification email shows the landing page.
- Send one test contact form and check GA4 DebugView and the email.
