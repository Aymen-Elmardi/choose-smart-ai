import type { Metadata } from 'next'
import CreditCardProcessingFeesSmallBusiness from '@/views/insights/CreditCardProcessingFeesSmallBusiness'

const TITLE = 'Credit Card Processing Fees for Small Business (2026 Guide)'
const DESCRIPTION =
  'What credit card processing fees really cost a US small business in 2026: real rates, where each fee goes, hidden charges and 9 ways to pay less.'
const PATH = '/insights/credit-card-processing-fees-small-business'
const COVER = '/insights/credit-card-processing-fees-small-business-cover.webp'
const COVER_ALT =
  'Illustration of a ginger cat in sunglasses and a green hoodie holding a credit card beside a laptop, next to the title Credit Card Processing Fees for Small Business.'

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
  return <CreditCardProcessingFeesSmallBusiness />
}
