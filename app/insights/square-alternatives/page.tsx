import type { Metadata } from 'next'
import SquareAlternatives from '@/views/insights/SquareAlternatives'

const TITLE = 'Square Alternatives (2026): 6 Options With Real US Pricing'
const DESCRIPTION =
  'The best Square alternatives for US businesses in 2026: Clover, Stripe Terminal, Toast, Shopify POS, Helcim and PayPal, compared on real rates and fees.'
const PATH = '/insights/square-alternatives'
const COVER = '/insights/square-alternatives-cover.webp'
const COVER_ALT =
  'Illustration of a ginger cat in sunglasses and a green hoodie at a laptop, next to the title Square Alternatives: A Complete Guide.'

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
  return <SquareAlternatives />
}
