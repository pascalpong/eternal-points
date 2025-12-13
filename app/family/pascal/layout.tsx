import { Metadata } from 'next'

export const metadata: Metadata = {
  title: "Pascal's Family – Eternal Points",
  description: "View Pascal's family donation dashboard. See credits, donations by relative, and spend credits at the temple shop.",
  openGraph: {
    title: "Pascal's Family – Eternal Points",
    description: "Family donation dashboard with credits and relatives breakdown.",
  },
}

export default function FamilyLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

