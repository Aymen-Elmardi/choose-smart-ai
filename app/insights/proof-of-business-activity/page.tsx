import type { Metadata } from 'next'
import ProofOfBusinessActivity from '@/views/insights/ProofOfBusinessActivity'

const TITLE = 'Proof of business activity: what it means, how to provide it'
const DESCRIPTION =
  'Payment processor asking for proof of business activity? Learn what counts as valid proof, why providers require it, and how to prepare it fast. US guide.'
const PATH = '/insights/proof-of-business-activity'
const COVER = '/insights/proof-of-business-activity-hero.webp'
const COVER_ALT =
  'A document checklist card showing five accepted proof of business activity items, each with a green checkmark'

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
  return <ProofOfBusinessActivity />
}
