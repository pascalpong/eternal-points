import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Pascal – Eternal Points Card',
  description: 'View Pascal\'s Eternal Points card. Check available credits earned from temple donations.',
  openGraph: {
    title: 'Pascal – Eternal Points Card',
    description: 'View Pascal\'s Eternal Points card balance and donation history.',
  },
}

export default function CardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

