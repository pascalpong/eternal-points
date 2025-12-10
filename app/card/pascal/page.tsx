'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { getTier, calculateCredits, calculateAvailableCredits } from '@/lib/tiers'
import type { Deceased, Donation, Relative } from '@/lib/database.types'

interface DonationWithRelative extends Donation {
  relatives: Relative | null
}

export default function CardPage() {
  const [pascal, setPascal] = useState<Deceased | null>(null)
  const [totalDonations, setTotalDonations] = useState(0)
  const [totalSpent, setTotalSpent] = useState(0)
  const [recentDonations, setRecentDonations] = useState<DonationWithRelative[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      const { data: pascalData } = await supabase
        .from('deceased')
        .select('*')
        .eq('name', 'Pascal')
        .single()

      if (pascalData) {
        const typedPascal = pascalData as Deceased
        setPascal(typedPascal)
        const pascalId = typedPascal.id

        // Load donations
        const { data: donations } = await supabase
          .from('donations')
          .select('amount')
          .eq('deceased_id', pascalId)

        if (donations) {
          const typedDonations = donations as { amount: number }[]
          setTotalDonations(typedDonations.reduce((sum, d) => sum + Number(d.amount), 0))
        }

        // Load spends
        const { data: spends } = await supabase
          .from('spends')
          .select('amount')
          .eq('deceased_id', pascalId)

        if (spends) {
          const typedSpends = spends as { amount: number }[]
          setTotalSpent(typedSpends.reduce((sum, s) => sum + Number(s.amount), 0))
        }

        // Load recent donations with relative info
        const { data: recent } = await supabase
          .from('donations')
          .select('*, relatives(*)')
          .eq('deceased_id', pascalId)
          .order('created_at', { ascending: false })
          .limit(5)

        if (recent) {
          setRecentDonations(recent as DonationWithRelative[])
        }
      }
      setLoading(false)
    }

    loadData()
  }, [])

  const tier = getTier(totalDonations)
  const totalCredits = calculateCredits(totalDonations)
  const availableCredits = calculateAvailableCredits(totalDonations, totalSpent)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-primary">
        <div className="text-text-secondary">Loading...</div>
      </div>
    )
  }

  if (!pascal) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-primary">
        <div className="card max-w-md text-center">
          <p className="text-error mb-4">Pascal not found in the database.</p>
          <p className="text-text-muted text-sm">Please run the SQL migration to seed the data.</p>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen p-4 flex items-center justify-center" style={{
      background: 'linear-gradient(135deg, #0f0f0f 0%, #1a1a1a 50%, #0f0f0f 100%)',
    }}>
      {/* Card Container */}
      <div className="w-full max-w-sm">
        {/* Main Card - styled like a credit card */}
        <div 
          className="relative rounded-3xl p-6 overflow-hidden golden-glow"
          style={{
            background: 'linear-gradient(145deg, #1a1a1a 0%, #252525 50%, #1a1a1a 100%)',
            border: '1px solid rgba(212, 175, 55, 0.3)',
            aspectRatio: '1.586 / 1', // Standard card ratio
          }}
        >
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-40 h-40 rounded-full opacity-10" style={{
            background: 'radial-gradient(circle, var(--accent-gold) 0%, transparent 70%)',
            transform: 'translate(30%, -30%)',
          }} />
          <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full opacity-5" style={{
            background: 'radial-gradient(circle, var(--accent-gold) 0%, transparent 70%)',
            transform: 'translate(-30%, 30%)',
          }} />

          {/* Card Header */}
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-gold to-accent-gold-dark flex items-center justify-center">
                <span className="text-bg-primary text-sm">✦</span>
              </div>
              <span className="text-xs text-text-muted uppercase tracking-wider">Eternal Points</span>
            </div>
            <span className={`badge text-xs ${tier.name === 'Tier 1' ? 'tier-1' : tier.name === 'Tier 2' ? 'tier-2' : 'tier-3'}`}>
              {tier.name}
            </span>
          </div>

          {/* Name */}
          <div className="mb-6 relative z-10">
            <p className="text-text-muted text-xs mb-1">In Memory Of</p>
            <h1 className="text-2xl font-semibold text-text-primary" style={{ fontFamily: 'var(--font-dm-serif)' }}>
              {pascal.display_name || pascal.name}
            </h1>
          </div>

          {/* Available Credits - Big Display */}
          <div className="relative z-10">
            <p className="text-text-muted text-xs uppercase tracking-wider mb-1">Available Credits</p>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-bold text-accent-gold" style={{
                textShadow: '0 0 30px rgba(212, 175, 55, 0.3)',
              }}>
                ฿{availableCredits.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Card Footer */}
          <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end relative z-10">
            <div>
              <p className="text-text-muted text-xs">{tier.displayRate} Cashback</p>
            </div>
            <div className="text-right">
              <p className="text-text-muted text-xs">Total Donated</p>
              <p className="text-text-primary text-sm font-medium">฿{totalDonations.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Stats below card */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="bg-bg-secondary rounded-xl p-3 text-center border border-border-subtle">
            <p className="text-text-muted text-xs mb-1">Total Donated</p>
            <p className="text-accent-gold font-semibold">฿{totalDonations.toLocaleString()}</p>
          </div>
          <div className="bg-bg-secondary rounded-xl p-3 text-center border border-border-subtle">
            <p className="text-text-muted text-xs mb-1">Total Credits</p>
            <p className="text-text-primary font-semibold">฿{totalCredits.toFixed(2)}</p>
          </div>
          <div className="bg-bg-secondary rounded-xl p-3 text-center border border-border-subtle">
            <p className="text-text-muted text-xs mb-1">Used</p>
            <p className="text-text-primary font-semibold">฿{totalSpent.toFixed(2)}</p>
          </div>
        </div>

        {/* Recent Activity */}
        {recentDonations.length > 0 && (
          <div className="mt-6 bg-bg-secondary rounded-xl p-4 border border-border-subtle">
            <h3 className="text-sm font-medium mb-3 text-text-muted">Recent Donations</h3>
            <div className="space-y-2">
              {recentDonations.map((donation) => (
                <div key={donation.id} className="flex justify-between items-center text-sm">
                  <span className="text-text-secondary">
                    {donation.relatives?.name || 'Anonymous'}
                  </span>
                  <span className="text-accent-gold">+฿{Number(donation.amount).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* NFC tap hint */}
        <div className="mt-6 text-center">
          <div className="inline-flex items-center gap-2 text-text-muted text-xs">
            <span className="w-6 h-6 rounded-full border border-border-subtle flex items-center justify-center">
              📱
            </span>
            <span>NFC Card View</span>
          </div>
        </div>
      </div>
    </main>
  )
}

