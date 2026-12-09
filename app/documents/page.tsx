import type { Metadata } from 'next'
import DocumentUpload from '@/views/DocumentUpload'

export const metadata: Metadata = {
  title: 'Upload your documents',
  description: 'Private page for uploading the documents for your merchant application.',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default function Page() {
  return <DocumentUpload />
}
