import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Donate – Eternal Points',
  description: "Make a donation in honor of a family member. Credits are pooled for the whole family.",
  openGraph: {
    title: 'Donate – Eternal Points',
    description: "Make a donation in honor of a family member.",
  },
}

export default function DonateLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

