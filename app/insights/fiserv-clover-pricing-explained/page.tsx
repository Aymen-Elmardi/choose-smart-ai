import type { Metadata } from 'next'
import FiservCloverFees from '@/views/insights/FiservCloverFees'

const TITLE = 'Clover Pricing 2026: Flex, Mini, Go Costs and Clover Fees'
const DESCRIPTION =
  'Clover pricing for US businesses: Flex, Mini, Go and Station prices, monthly plan fees, what Clover charges per transaction, and the real monthly cost.'
const PATH = '/insights/fiserv-clover-pricing-explained'
const COVER = '/insights/clover-pricing-cover.webp'
const COVER_ALT =
  'Illustration of a golden retriever in a green hoodie at a laptop, next to the title How Much Does Clover Cost? Devices, Plans and Fees Explained.'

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
  return <FiservCloverFees />
}
