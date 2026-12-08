import type { Metadata } from 'next'
import localFont from 'next/font/local'
import Script from 'next/script'
import './globals.css'
import { Providers } from './providers'
import AppErrorBoundary from '@/components/AppErrorBoundary'
import CookieConsent from '@/components/CookieConsent'
import { LOGO } from '@/lib/brand'

// Fonts are self-hosted so the build never fetches from Google Fonts (that
// fetch failed on CI and broke production deploys). The files in app/fonts
// are the Latin subsets Google serves, the only subsets the site's text uses.
// The family names stay "Inter" and "Space Grotesk", which Tailwind's
// font-sans and globals.css refer to by name.
const inter = localFont({
  src: './fonts/inter-latin-var.woff2',
  weight: '100 900',
  variable: '--font-inter',
  display: 'swap',
  declarations: [{ prop: 'font-family', value: 'Inter' }],
})

// Headings, logo wordmark and stat numbers in the 2026 homepage design.
const spaceGrotesk = localFont({
  src: './fonts/space-grotesk-latin-var.woff2',
  weight: '500 700',
  variable: '--font-space-grotesk',
  display: 'swap',
  declarations: [{ prop: 'font-family', value: 'Space Grotesk' }],
})

// Where analytics waits for consent (ISO 3166-1 codes): the UK, the EU and
// EEA countries, and Switzerland.
const CONSENT_REGIONS = [
  'GB', 'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU',
  'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'IS', 'LI', 'NO', 'CH',
]

export const metadata: Metadata = {
  metadataBase: new URL('https://chosepayments.com'),
  title: {
    default: 'ChosePayments: Payment Processor Matching for UK Merchants',
    template: '%s | ChosePayments',
  },
  description:
    'Find the right payment processor for your business. Avoid frozen accounts and rejections. Get matched with a provider that fits your risk profile in 2 minutes.',
  openGraph: {
    type: 'website',
    siteName: 'ChosePayments',
    images: [
      {
        url: '/og-default.png',
        width: 1200,
        height: 630,
        alt: 'ChosePayments',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@chosepayments',
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      // No SVG variant for the 2026 mark yet. Left out deliberately: browsers
      // prefer an SVG icon over every PNG, so a stale one silently wins the tab.
      { url: LOGO.icons.png32, type: 'image/png', sizes: '32x32' },
      { url: LOGO.icons.png16, type: 'image/png', sizes: '16x16' },
      { url: LOGO.icons.ico, sizes: 'any' },
    ],
    apple: LOGO.icons.apple,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${spaceGrotesk.variable}`} data-scroll-behavior="smooth">
      <body>
        <Providers>
          <AppErrorBoundary>
            {children}
          </AppErrorBoundary>
          <CookieConsent />
        </Providers>
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-L6LB24F1J8" strategy="afterInteractive" />
        {/* Google Consent Mode v2, set before `config` so the first hit obeys it.
            UK, EU/EEA and Swiss visitors (Google decides the region from the
            IP) start with analytics_storage denied: GA sends cookieless pings
            and sets no _ga cookie until they click Accept. Everyone else keeps
            analytics on unless they click Reject. A choice saved by
            CookieConsent (cp_consent, 12 months) is applied here on every page
            load; CookieConsent sends the update itself when the banner is
            clicked. The site runs no ads, so the ad signals stay denied. Clarity
            is loaded by CookieConsent, not here. */}
        <Script id="gtag-init" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
var cpAds={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
gtag('consent','default',Object.assign({analytics_storage:'denied',region:${JSON.stringify(CONSENT_REGIONS)}},cpAds));
gtag('consent','default',Object.assign({analytics_storage:'granted'},cpAds));
try{var cpSaved=JSON.parse(localStorage.getItem('cp_consent')||'null');if(cpSaved&&Date.now()-cpSaved.at<=31536e6&&(cpSaved.value==='accepted'||cpSaved.value==='rejected'))gtag('consent','update',{analytics_storage:cpSaved.value==='accepted'?'granted':'denied'});}catch(e){}
gtag('js',new Date());gtag('config','G-L6LB24F1J8');`}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: `{"@context":"https://schema.org","@graph":[{"@type":"Organization","@id":"https://chosepayments.com/#organization","name":"ChosePayments","alternateName":["Chose Payments","Choose Payments"],"url":"https://chosepayments.com/","logo":"https://chosepayments.com/favicon.png","description":"Independent payment advisory that helps US businesses find, compare and switch payment processors.","areaServed":"US","contactPoint":{"@type":"ContactPoint","contactType":"customer support","url":"https://chosepayments.com/contact","areaServed":"US","availableLanguage":"English"},"sameAs":["https://www.linkedin.com/company/chosepayments"]},{"@type":"WebSite","@id":"https://chosepayments.com/#website","url":"https://chosepayments.com","name":"ChosePayments","description":"Independent payment advisory that helps US businesses find, compare and switch payment processors.","publisher":{"@id":"https://chosepayments.com/#organization"},"sameAs":["https://www.linkedin.com/company/chosepayments"]}]}`,
          }}
        />
      </body>
    </html>
  )
}
