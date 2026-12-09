import type { Metadata } from 'next'
import OpsDocuments from '@/views/OpsDocuments'

export const metadata: Metadata = {
  title: 'Document requests',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default function Page() {
  return <OpsDocuments />
}
