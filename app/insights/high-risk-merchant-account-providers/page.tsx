import type { Metadata } from 'next'
import HighRiskMerchantAccountProviders from '@/views/insights/HighRiskMerchantAccountProviders'

const TITLE = 'High Risk Merchant Account Providers (2026): 6 Compared'
const DESCRIPTION =
  'Compare 6 US high risk merchant account providers: PaymentCloud, Durango, Easy Pay Direct, Soar, Corepay, Payment Nerds. Pricing, reserves and red flags.'
const PATH = '/insights/high-risk-merchant-account-providers'
const COVER = '/insights/high-risk-merchant-account-providers-cover.webp'
const COVER_ALT =
  'Illustration of a ginger cat detective in a green cap and coat looking at a credit card through a magnifying glass, next to the title High Risk Merchant Account Providers.'

export const metadata: Metadata = {
  // `absolute`: the brief sets the exact title tag, without the brand suffix.
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    url: `https://chosepayments.com${PATH}`,
    images: [{ url: COVER, width: 1672, height: 941, alt: COVER_ALT }],
    title: TITLE,
    description: DESCRIPTION,
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [COVER],
  },
}

export default function Page() {
  return <HighRiskMerchantAccountProviders />
}
