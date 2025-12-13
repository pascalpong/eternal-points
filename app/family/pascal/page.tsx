'use client'

import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { getTier, calculateCredits, calculateAvailableCredits } from '@/lib/tiers'
import type { Deceased, Family } from '@/lib/database.types'
import Link from 'next/link'

interface DeceasedStats {
  deceased: Deceased
  totalDonated: number
  percentage: number
}

interface RelativeStats {
  name: string
  totalDonated: number
  percentage: number
}

interface DonationActivity {
  id: string
  amount: number
  created_at: string
  relativeName: string
  deceasedName: string
}

export default function FamilyPascalPage() {
  const [relativeName, setRelativeName] = useState<string | null>(null)
  const [nameInput, setNameInput] = useState('')
  const [family, setFamily] = useState<Family | null>(null)
  const [familyMembers, setFamilyMembers] = useState<Deceased[]>([])
  const [totalDonations, setTotalDonations] = useState(0)
  const [totalSpent, setTotalSpent] = useState(0)
  const [deceasedStats, setDeceasedStats] = useState<DeceasedStats[]>([])
  const [relativeStats, setRelativeStats] = useState<RelativeStats[]>([])
  const [recentActivity, setRecentActivity] = useState<DonationActivity[]>([])
  const [loading, setLoading] = useState(true)

  // Check for stored name on mount
  useEffect(() => {
    const stored = localStorage.getItem('ep_relative_name')
    if (stored) {
      setRelativeName(stored)
    }
    setLoading(false)
  }, [])

  const handleSaveName = () => {
    if (nameInput.trim()) {
      localStorage.setItem('ep_relative_name', nameInput.trim())
      setRelativeName(nameInput.trim())
    }
  }

  const handleChangeName = () => {
    localStorage.removeItem('ep_relative_name')
    setRelativeName(null)
    setNameInput('')
  }

  // Load family data
  const loadData = useCallback(async () => {
    // Find Pascal's Family
    const { data: familyData } = await supabase
      .from('families')
      .select('*')
      .eq('name', "Pascal's Family")
      .single()

    if (!familyData) return

    const typedFamily = familyData as Family
    setFamily(typedFamily)

    // Get family members (deceased people in this family)
    const { data: membersData } = await supabase
      .from('family_members')
      .select('deceased_id, deceased(*)')
      .eq('family_id', typedFamily.id)

    if (membersData) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const members = membersData.map((m: any) => m.deceased as Deceased).filter(Boolean)
      setFamilyMembers(members)
    }

    // Load all donations for this family
    const { data: donations } = await supabase
      .from('donations')
      .select('amount, deceased_id, relatives(name), deceased(name, display_name)')
      .eq('family_id', typedFamily.id)

    if (donations) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const typedDonations = donations as any[]
      
      // Calculate family total
      const total = typedDonations.reduce((sum, d) => sum + Number(d.amount), 0)
      setTotalDonations(total)

      // Aggregate by deceased
      const deceasedMap = new Map<string, { deceased: Deceased; total: number }>()
      typedDonations.forEach((d) => {
        const deceased = d.deceased as Deceased
        if (deceased) {
          const key = deceased.id || deceased.name
          const current = deceasedMap.get(key)
          if (current) {
            current.total += Number(d.amount)
          } else {
            deceasedMap.set(key, { deceased, total: Number(d.amount) })
          }
        }
      })

      const dStats: DeceasedStats[] = Array.from(deceasedMap.values())
        .map(({ deceased, total }) => ({
          deceased,
          totalDonated: total,
          percentage: total > 0 ? (total / total) * 100 : 0,
        }))
        .sort((a, b) => b.totalDonated - a.totalDonated)

      // Recalculate percentages with family total
      dStats.forEach((s) => {
        s.percentage = total > 0 ? (s.totalDonated / total) * 100 : 0
      })
      setDeceasedStats(dStats)

      // Aggregate by relative
      const relativeMap = new Map<string, number>()
      typedDonations.forEach((d) => {
        const name = d.relatives?.name || 'Anonymous'
        const current = relativeMap.get(name) || 0
        relativeMap.set(name, current + Number(d.amount))
      })

      const rStats: RelativeStats[] = Array.from(relativeMap.entries())
        .map(([name, totalDonated]) => ({
          name,
          totalDonated,
          percentage: total > 0 ? (totalDonated / total) * 100 : 0,
        }))
        .sort((a, b) => b.totalDonated - a.totalDonated)

      setRelativeStats(rStats)
    }

    // Load spends for this family
    const { data: spends } = await supabase
      .from('spends')
      .select('amount')
      .eq('family_id', typedFamily.id)

    if (spends) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const typedSpends = spends as any[]
      setTotalSpent(typedSpends.reduce((sum, s) => sum + Number(s.amount), 0))
    }

    // Load recent activity
    const { data: recentDonations } = await supabase
      .from('donations')
      .select('id, amount, created_at, relatives(name), deceased(name, display_name)')
      .eq('family_id', typedFamily.id)
      .order('created_at', { ascending: false })
      .limit(20)

    if (recentDonations) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const activity: DonationActivity[] = (recentDonations as any[]).map((d) => ({
        id: d.id,
        amount: Number(d.amount),
        created_at: d.created_at,
        relativeName: d.relatives?.name || 'Anonymous',
        deceasedName: d.deceased?.display_name || d.deceased?.name || 'Unknown',
      }))
      setRecentActivity(activity)
    }
  }, [])

  useEffect(() => {
    if (relativeName) {
      loadData()
    }
  }, [relativeName, loadData])

  // Realtime subscription for family donations
  useEffect(() => {
    if (!family) return

    const channel = supabase
      .channel('family-donations')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'donations',
          filter: `family_id=eq.${family.id}`,
        },
        () => {
          loadData()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [family, loadData])

  // Realtime subscription for family spends
  useEffect(() => {
    if (!family) return

    const channel = supabase
      .channel('family-spends')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'spends',
          filter: `family_id=eq.${family.id}`,
        },
        () => {
          loadData()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [family, loadData])

  const tier = getTier(totalDonations)
  const totalCredits = calculateCredits(totalDonations)
  const availableCredits = calculateAvailableCredits(totalDonations, totalSpent)
  const maxDeceasedDonation = Math.max(...deceasedStats.map((d) => d.totalDonated), 1)
  const maxRelativeDonation = Math.max(...relativeStats.map((r) => r.totalDonated), 1)

  // Name entry screen
  if (!relativeName) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="card max-w-md w-full text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-accent-gold to-accent-gold-dark flex items-center justify-center">
            <span className="text-2xl">👋</span>
          </div>
          <h1 className="text-2xl font-semibold mb-2" style={{ fontFamily: 'var(--font-dm-serif)' }}>
            Welcome to Pascal's Family
          </h1>
          <p className="text-text-secondary text-sm mb-6">
            Please enter your name to view the family dashboard
          </p>
          <div className="space-y-4">
            <input
              type="text"
              className="input text-center"
              placeholder="Your name"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
              autoFocus
            />
            <button
              onClick={handleSaveName}
              disabled={!nameInput.trim()}
              className="btn-primary w-full"
            >
              Continue
            </button>
          </div>
          <Link href="/tap" className="text-text-muted text-sm mt-4 inline-block hover:text-accent-gold">
            ← Back to role select
          </Link>
        </div>
      </main>
    )
  }

  if (!family) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-text-secondary">Loading family data...</div>
      </main>
    )
  }

  return (
    <main className="min-h-screen p-6 md:p-10">
      {/* Header */}
      <header className="mb-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent-gold to-accent-gold-dark flex items-center justify-center">
              <span className="text-xl">👨‍👩‍👧</span>
            </div>
            <div>
              <h1 className="text-2xl font-semibold" style={{ fontFamily: 'var(--font-dm-serif)' }}>
                {family.name}
              </h1>
              <p className="text-text-secondary text-sm">
                Hello, <span className="text-accent-gold">{relativeName}</span>
                <button 
                  onClick={handleChangeName}
                  className="ml-2 text-text-muted hover:text-text-primary text-xs underline"
                >
                  (change)
                </button>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="live-dot"></div>
            <span className="text-text-muted text-sm">Live</span>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto">
        {/* Family Summary Card */}
        <div className="card golden-glow mb-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="text-text-muted text-sm mb-1">Family pooled credits</p>
              <h2 className="text-xl font-semibold">{family.name}</h2>
              <p className="text-text-muted text-xs mt-1">
                {familyMembers.length} members: {familyMembers.map(m => m.display_name || m.name).join(', ')}
              </p>
            </div>
            <span className={`badge ${tier.name === 'Tier 1' ? 'tier-1' : tier.name === 'Tier 2' ? 'tier-2' : 'tier-3'}`}>
              {tier.name} • {tier.displayRate}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-bg-tertiary rounded-xl p-4">
              <p className="text-text-muted text-xs uppercase tracking-wide mb-1">Total Donated</p>
              <p className="text-xl font-semibold text-accent-gold">฿{totalDonations.toLocaleString()}</p>
            </div>
            <div className="bg-bg-tertiary rounded-xl p-4">
              <p className="text-text-muted text-xs uppercase tracking-wide mb-1">Tier Rate</p>
              <p className="text-xl font-semibold">{tier.displayRate}</p>
            </div>
            <div className="bg-bg-tertiary rounded-xl p-4">
              <p className="text-text-muted text-xs uppercase tracking-wide mb-1">Credits Earned</p>
              <p className="text-xl font-semibold">฿{totalCredits.toFixed(2)}</p>
            </div>
            <div className="bg-bg-tertiary rounded-xl p-4">
              <p className="text-text-muted text-xs uppercase tracking-wide mb-1">Credits Spent</p>
              <p className="text-xl font-semibold">฿{totalSpent.toFixed(2)}</p>
            </div>
            <div className="bg-bg-tertiary rounded-xl p-4 col-span-2 md:col-span-1">
              <p className="text-text-muted text-xs uppercase tracking-wide mb-1">Available</p>
              <p className="text-2xl font-bold text-success">฿{availableCredits.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Link href="/donate" className="card card-hover text-center py-4">
            <span className="text-2xl mb-2 block">💰</span>
            <span className="text-sm font-medium">Donate</span>
          </Link>
          <Link href="/shop" className="card card-hover text-center py-4">
            <span className="text-2xl mb-2 block">🛒</span>
            <span className="text-sm font-medium">Shop</span>
          </Link>
          <Link href="/card" className="card card-hover text-center py-4">
            <span className="text-2xl mb-2 block">💳</span>
            <span className="text-sm font-medium">NFC Card</span>
          </Link>
          <Link href="/tap" className="card card-hover text-center py-4">
            <span className="text-2xl mb-2 block">📱</span>
            <span className="text-sm font-medium">Role Select</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Donations by Deceased */}
          <div className="card">
            <h3 className="font-semibold text-lg mb-6 flex items-center gap-2">
              <span>☸</span>
              Donations by Deceased Member
            </h3>

            {deceasedStats.length === 0 ? (
              <p className="text-text-muted text-center py-8">No donations yet</p>
            ) : (
              <div className="space-y-3">
                {deceasedStats.map((stat, i) => (
                  <div key={i}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium text-sm">{stat.deceased.display_name || stat.deceased.name}</span>
                      <span className="text-text-muted text-sm">
                        ฿{stat.totalDonated.toLocaleString()} ({stat.percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-6 bg-bg-tertiary rounded-lg overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-accent-gold to-accent-gold-light rounded-lg transition-all duration-500"
                        style={{ width: `${(stat.totalDonated / maxDeceasedDonation) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Donations by Relative */}
          <div className="card">
            <h3 className="font-semibold text-lg mb-6 flex items-center gap-2">
              <span>👥</span>
              Donations by Relative
            </h3>

            {relativeStats.length === 0 ? (
              <p className="text-text-muted text-center py-8">No donations yet</p>
            ) : (
              <div className="space-y-3">
                {relativeStats.map((stat, i) => (
                  <div key={i}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium text-sm">{stat.name}</span>
                      <span className="text-text-muted text-sm">
                        ฿{stat.totalDonated.toLocaleString()} ({stat.percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-6 bg-bg-tertiary rounded-lg overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-lg transition-all duration-500"
                        style={{ width: `${(stat.totalDonated / maxRelativeDonation) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <div className="live-dot"></div>
            <h3 className="font-semibold">Recent Family Activity</h3>
          </div>

          {recentActivity.length === 0 ? (
            <p className="text-text-muted text-center py-8">No activity yet. Make a donation to get started!</p>
          ) : (
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
              {recentActivity.map((activity, i) => (
                <div
                  key={activity.id}
                  className={`flex justify-between items-center py-3 border-b border-border-subtle last:border-0 ${i === 0 ? 'fade-in' : ''}`}
                >
                  <div>
                    <p className="font-medium text-sm">
                      {activity.relativeName} <span className="text-text-muted">→</span> {activity.deceasedName}
                    </p>
                    <p className="text-text-muted text-xs">
                      {new Date(activity.created_at).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <span className="text-accent-gold font-semibold">
                    +฿{activity.amount.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
