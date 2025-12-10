import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Temple Shop – Use Credits for Pascal',
  description: 'Use your earned credits to purchase temple offerings. Apply cashback credits from donations made in honor of Pascal.',
  openGraph: {
    title: 'Temple Shop – Use Credits for Pascal',
    description: 'Use your earned credits to purchase temple offerings.',
  },
}

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

