'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { getTier, calculateCredits, calculateAvailableCredits } from '@/lib/tiers'
import type { Deceased, Donation, Relative } from '@/lib/database.types'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'

interface DonationWithRelative extends Donation {
  relatives: Relative | null
}

interface DeceasedStats {
  deceased: Deceased
  totalDonations: number
  totalSpent: number
}

const CHART_COLORS = ['#d4af37', '#f4d03f', '#b8860b', '#ffd700', '#daa520']

export default function Dashboard() {
  const [allDeceased, setAllDeceased] = useState<DeceasedStats[]>([])
  const [pascal, setPascal] = useState<Deceased | null>(null)
  const [pascalDonations, setPascalDonations] = useState<DonationWithRelative[]>([])
  const [pascalTotalDonations, setPascalTotalDonations] = useState(0)
  const [pascalTotalSpent, setPascalTotalSpent] = useState(0)
  const [loading, setLoading] = useState(true)

  // Load all deceased people with their stats
  const loadAllDeceased = async () => {
    const { data: deceased } = await supabase
      .from('deceased')
      .select('*')
      .order('created_at', { ascending: true })

    if (deceased) {
      const typedDeceased = deceased as Deceased[]
      const statsPromises = typedDeceased.map(async (d) => {
        const { data: donations } = await supabase
          .from('donations')
          .select('amount')
          .eq('deceased_id', d.id)

        const { data: spends } = await supabase
          .from('spends')
          .select('amount')
          .eq('deceased_id', d.id)

        const typedDonations = (donations || []) as { amount: number }[]
        const typedSpends = (spends || []) as { amount: number }[]

        const totalDonations = typedDonations.reduce((sum, don) => sum + Number(don.amount), 0)
        const totalSpent = typedSpends.reduce((sum, sp) => sum + Number(sp.amount), 0)

        return { deceased: d, totalDonations, totalSpent }
      })

      const stats = await Promise.all(statsPromises)
      setAllDeceased(stats)
    }
  }

  useEffect(() => {
    loadAllDeceased()
  }, [])

  // Load Pascal-specific data
  useEffect(() => {
    async function loadPascalData() {
      // Find Pascal
      const { data: pascalData } = await supabase
        .from('deceased')
        .select('*')
        .eq('name', 'Pascal')
        .single()

      if (!pascalData) {
        setLoading(false)
        return
      }

      const typedPascal = pascalData as Deceased
      setPascal(typedPascal)

      // Load Pascal's donations with relative info
      const { data: donations } = await supabase
        .from('donations')
        .select('*, relatives(*)')
        .eq('deceased_id', typedPascal.id)
        .order('created_at', { ascending: false })
        .limit(20)

      if (donations) {
        setPascalDonations(donations as DonationWithRelative[])
      }

      // Load Pascal's total donations (all, not just last 20)
      const { data: allDonations } = await supabase
        .from('donations')
        .select('amount')
        .eq('deceased_id', typedPascal.id)

      if (allDonations) {
        const typedAllDonations = allDonations as { amount: number }[]
        const total = typedAllDonations.reduce((sum, d) => sum + Number(d.amount), 0)
        setPascalTotalDonations(total)
      }

      // Load Pascal's spends
      const { data: spends } = await supabase
        .from('spends')
        .select('amount')
        .eq('deceased_id', typedPascal.id)

      if (spends) {
        const typedSpends = spends as { amount: number }[]
        const total = typedSpends.reduce((sum, s) => sum + Number(s.amount), 0)
        setPascalTotalSpent(total)
      }

      setLoading(false)
    }

    loadPascalData()
  }, [])

  // Set up realtime subscription for Pascal's donations
  useEffect(() => {
    if (!pascal) return

    const channel = supabase
      .channel('pascal-donations')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'donations',
          filter: `deceased_id=eq.${pascal.id}`,
        },
        async (payload) => {
          // Fetch the new donation with relative info
          const { data: newDonation } = await supabase
            .from('donations')
            .select('*, relatives(*)')
            .eq('id', (payload.new as { id: string }).id)
            .single()

          if (newDonation) {
            const typedDonation = newDonation as DonationWithRelative
            setPascalDonations((prev) => [typedDonation, ...prev].slice(0, 20))
            setPascalTotalDonations((prev) => prev + Number(typedDonation.amount))
            // Reload all deceased stats for chart update
            loadAllDeceased()
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [pascal])

  // Set up realtime subscription for Pascal's spends
  useEffect(() => {
    if (!pascal) return

    const channel = supabase
      .channel('pascal-spends')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'spends',
          filter: `deceased_id=eq.${pascal.id}`,
        },
        (payload) => {
          setPascalTotalSpent((prev) => prev + Number((payload.new as { amount: number }).amount))
          loadAllDeceased()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [pascal])

  const tier = getTier(pascalTotalDonations)
  const totalCredits = calculateCredits(pascalTotalDonations)
  const availableCredits = calculateAvailableCredits(pascalTotalDonations, pascalTotalSpent)

  // Prepare chart data
  const chartData = allDeceased.map((item) => ({
    name: item.deceased.display_name?.split(' ')[0] || item.deceased.name,
    donations: item.totalDonations,
    credits: calculateAvailableCredits(item.totalDonations, item.totalSpent),
  }))

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-text-secondary">Loading...</div>
      </div>
    )
  }

  return (
    <main className="min-h-screen p-6 md:p-10">
      {/* Header */}
      <header className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-gold to-accent-gold-dark flex items-center justify-center">
            <span className="text-bg-primary text-lg">✦</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">Eternal Points</h1>
        </div>
        <p className="text-text-secondary text-sm">Temple Staff Dashboard</p>
      </header>

      {/* Chart Section */}
      <section className="mb-10">
        <h2 className="text-xl font-medium mb-4 flex items-center gap-2">
          <span className="text-text-muted">📊</span>
          Donations & Credits Overview
        </h2>
        <div className="card">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Donations Bar Chart */}
            <div>
              <h3 className="text-sm text-text-muted mb-4 uppercase tracking-wide">Total Donations (THB)</h3>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fill: '#a0a0a0', fontSize: 12 }}
                      axisLine={{ stroke: '#333' }}
                    />
                    <YAxis 
                      tick={{ fill: '#a0a0a0', fontSize: 12 }}
                      axisLine={{ stroke: '#333' }}
                      tickFormatter={(value) => `฿${value.toLocaleString()}`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1a1a1a',
                        border: '1px solid #333',
                        borderRadius: '8px',
                        color: '#f5f5f5',
                      }}
                      formatter={(value: number) => [`฿${value.toLocaleString()}`, 'Donations']}
                    />
                    <Bar dataKey="donations" radius={[6, 6, 0, 0]}>
                      {chartData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Credits Bar Chart */}
            <div>
              <h3 className="text-sm text-text-muted mb-4 uppercase tracking-wide">Available Credits (THB)</h3>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fill: '#a0a0a0', fontSize: 12 }}
                      axisLine={{ stroke: '#333' }}
                    />
                    <YAxis 
                      tick={{ fill: '#a0a0a0', fontSize: 12 }}
                      axisLine={{ stroke: '#333' }}
                      tickFormatter={(value) => `฿${value.toFixed(0)}`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1a1a1a',
                        border: '1px solid #333',
                        borderRadius: '8px',
                        color: '#f5f5f5',
                      }}
                      formatter={(value: number) => [`฿${value.toFixed(2)}`, 'Credits']}
                    />
                    <Bar dataKey="credits" radius={[6, 6, 0, 0]}>
                      {chartData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill="#4ade80" fillOpacity={0.7 + (index * 0.06)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column - All Deceased */}
        <section>
          <h2 className="text-xl font-medium mb-4 flex items-center gap-2">
            <span className="text-text-muted">☸</span>
            Deceased Registry
          </h2>
          <div className="grid gap-4 stagger-children">
            {allDeceased.map((item) => {
              const itemTier = getTier(item.totalDonations)
              const itemCredits = calculateAvailableCredits(item.totalDonations, item.totalSpent)
              return (
                <div key={item.deceased.id} className="card card-hover">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-lg">
                        {item.deceased.display_name || item.deceased.name}
                      </h3>
                      {item.deceased.notes && (
                        <p className="text-text-muted text-sm mt-1">{item.deceased.notes}</p>
                      )}
                    </div>
                    <span className={`badge ${itemTier.name === 'Tier 1' ? 'tier-1' : itemTier.name === 'Tier 2' ? 'tier-2' : 'tier-3'}`}>
                      {itemTier.displayRate}
                    </span>
                  </div>
                  <div className="mt-4 flex gap-6 text-sm">
                    <div>
                      <span className="text-text-muted">Donated</span>
                      <p className="font-medium text-accent-gold">฿{item.totalDonations.toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-text-muted">Credits</span>
                      <p className="font-medium text-success">฿{itemCredits.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Right Column - Pascal Live Panel */}
        <section>
          <h2 className="text-xl font-medium mb-4 flex items-center gap-2">
            <div className="live-dot"></div>
            Pascal Live Panel
          </h2>

          {/* Pascal Stats Card */}
          <div className="card golden-glow mb-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-text-muted text-sm mb-1">Honoring</p>
                <h3 className="text-2xl font-semibold" style={{ fontFamily: 'var(--font-dm-serif)' }}>
                  {pascal?.display_name || 'Pascal'}
                </h3>
              </div>
              <span className={`badge ${tier.name === 'Tier 1' ? 'tier-1' : tier.name === 'Tier 2' ? 'tier-2' : 'tier-3'}`}>
                {tier.name} • {tier.displayRate}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-bg-tertiary rounded-xl p-4">
                <p className="text-text-muted text-xs uppercase tracking-wide mb-1">Total Donated</p>
                <p className="text-xl font-semibold text-accent-gold">฿{pascalTotalDonations.toLocaleString()}</p>
              </div>
              <div className="bg-bg-tertiary rounded-xl p-4">
                <p className="text-text-muted text-xs uppercase tracking-wide mb-1">Total Credits</p>
                <p className="text-xl font-semibold">฿{totalCredits.toFixed(2)}</p>
              </div>
              <div className="bg-bg-tertiary rounded-xl p-4">
                <p className="text-text-muted text-xs uppercase tracking-wide mb-1">Available</p>
                <p className="text-xl font-semibold text-success">฿{availableCredits.toFixed(2)}</p>
              </div>
            </div>

            {pascalTotalSpent > 0 && (
              <p className="text-text-muted text-sm mt-4">
                Credits used: ฿{pascalTotalSpent.toFixed(2)}
              </p>
            )}
          </div>

          {/* Quick Links */}
          <div className="card mb-6 bg-bg-tertiary border-dashed">
            <p className="text-text-muted text-sm mb-3">Demo Links</p>
            <div className="flex flex-wrap gap-3">
              <a href="/pascal" className="text-accent-gold hover:text-accent-gold-light text-sm underline underline-offset-2">
                /pascal → Donate
              </a>
              <a href="/shop/pascal" className="text-accent-gold hover:text-accent-gold-light text-sm underline underline-offset-2">
                /shop/pascal → Shop
              </a>
              <a href="/card/pascal" className="text-accent-gold hover:text-accent-gold-light text-sm underline underline-offset-2">
                /card/pascal → NFC Card
              </a>
            </div>
          </div>

          {/* Recent Donations Feed */}
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <div className="live-dot"></div>
              <h4 className="font-medium">Recent Donations</h4>
              <span className="text-text-muted text-sm">(Live)</span>
            </div>

            {pascalDonations.length === 0 ? (
              <p className="text-text-muted text-sm">No donations yet. Use /pascal to make one!</p>
            ) : (
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                {pascalDonations.map((donation, index) => (
                  <div
                    key={donation.id}
                    className={`flex justify-between items-center py-3 border-b border-border-subtle last:border-0 ${index === 0 ? 'fade-in' : ''}`}
                  >
                    <div>
                      <p className="font-medium">
                        {donation.relatives?.name || 'Anonymous'}
                      </p>
                      <p className="text-text-muted text-xs">
                        {new Date(donation.created_at).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <span className="text-accent-gold font-semibold">
                      +฿{Number(donation.amount).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
