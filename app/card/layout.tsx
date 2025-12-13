import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Family Card – Eternal Points',
  description: "View your family's pooled Eternal Points credits and donation history.",
  openGraph: {
    title: 'Family Card – Eternal Points',
    description: "Family pooled credits card view.",
  },
}

export default function CardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

