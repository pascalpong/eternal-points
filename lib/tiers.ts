export interface Tier {
  name: string
  rate: number
  minThreshold: number
  maxThreshold: number | null
  displayRate: string
}

export const TIERS: Tier[] = [
  {
    name: 'Tier 1',
    rate: 0.02,
    minThreshold: 0,
    maxThreshold: 999,
    displayRate: '2%',
  },
  {
    name: 'Tier 2',
    rate: 0.05,
    minThreshold: 1000,
    maxThreshold: 4999,
    displayRate: '5%',
  },
  {
    name: 'Tier 3',
    rate: 0.10,
    minThreshold: 5000,
    maxThreshold: null,
    displayRate: '10%',
  },
]

export function getTier(totalDonations: number): Tier {
  if (totalDonations >= 5000) {
    return TIERS[2] // Tier 3
  } else if (totalDonations >= 1000) {
    return TIERS[1] // Tier 2
  }
  return TIERS[0] // Tier 1
}

export function calculateCredits(totalDonations: number): number {
  const tier = getTier(totalDonations)
  return totalDonations * tier.rate
}

export function calculateAvailableCredits(totalDonations: number, totalSpent: number): number {
  const totalCredits = calculateCredits(totalDonations)
  return Math.max(0, totalCredits - totalSpent)
}



