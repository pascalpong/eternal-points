import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'NFC Tap – Eternal Points',
  description: 'Choose your role: Temple Staff, Offering Shop, or Family member. Welcome to Eternal Points.',
  openGraph: {
    title: 'NFC Tap – Eternal Points',
    description: 'Choose your role to continue.',
  },
}

export default function TapLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

