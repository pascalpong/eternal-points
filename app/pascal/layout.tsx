import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Donate for Pascal – Eternal Points',
  description: 'Make a donation in honor of Pascal. Your contribution earns cashback credits that can be used for temple offerings.',
  openGraph: {
    title: 'Donate for Pascal – Eternal Points',
    description: 'Make a donation in honor of Pascal. Earn cashback credits for temple offerings.',
  },
}

export default function PascalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}



