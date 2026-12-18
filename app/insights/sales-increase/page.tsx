import type { Metadata } from 'next'
import SalesIncrease from '@/views/insights/SalesIncrease'

const TITLE = 'Why sales growth triggers a payment processor document request'
const DESCRIPTION =
  'Why does a sales increase trigger a payment processor document request? Learn the real triggers, what to submit, and how to avoid a payout hold.'
const PATH = '/insights/sales-increase'
const COVER = '/insights/sales-increase-hero.webp'
const COVER_ALT =
  'Three badge cards showing the three main triggers for an account review: volume change, dispute rate, and delivery or billing window'

export const metadata: Metadata = {
  // `absolute`: the brief sets the exact title tag, without the brand suffix.
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    url: `https://chosepayments.com${PATH}`,
    images: [{ url: COVER, width: 1600, height: 900, alt: COVER_ALT }],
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
  return <SalesIncrease />
}
