import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About – Eternal Points',
  description: 'Learn how Eternal Points works: a place-based merit ledger for Thai temples. Families donate, earn credits, and use them for offerings.',
  openGraph: {
    title: 'About – Eternal Points',
    description: 'A place-based merit ledger for Thai temples.',
  },
}

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

