import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Temple Shop – Eternal Points',
  description: "Use your family's pooled credits to purchase temple offerings.",
  openGraph: {
    title: 'Temple Shop – Eternal Points',
    description: "Use family credits for temple offerings.",
  },
}

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

