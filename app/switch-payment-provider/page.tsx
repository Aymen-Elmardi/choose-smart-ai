import type { Metadata } from 'next'
import SwitchProvider from '@/views/SwitchProvider'

const TITLE = 'How to Switch Payment Processors Without Getting Stuck'
const DESCRIPTION =
  'Switching payment processors? Check exit fees, terminal leases and auto-renewals first, then follow 8 steps to switch without losing sales or payouts.'
const PATH = '/switch-payment-provider'
const COVER = '/insights/switch-payment-provider-cover.webp'
// Describes the supplied cover (owner decision, 2026-12-14).
const COVER_ALT =
  'Illustration of a ginger cat in sunglasses and a green hoodie flipping a switch from off to on, next to the title Switch Payment Provider: When, Why and How?'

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
  return <SwitchProvider />
}
