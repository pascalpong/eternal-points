'use client'

import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { getTier, calculateCredits, calculateAvailableCredits } from '@/lib/tiers'
import type { Family } from '@/lib/database.types'
import Link from 'next/link'

const OFFERINGS = [
  { id: 'incense', name: 'Incense Bundle', emoji: '🪔' },
  { id: 'candles', name: 'Candles', emoji: '🕯️' },
  { id: 'flowers', name: 'Lotus Flowers', emoji: '🪷' },
  { id: 'fruit', name: 'Fruit Offering', emoji: '🍊' },
  { id: 'other', name: 'Other Items', emoji: '🙏' },
]

export default function ShopPage() {
  const [family, setFamily] = useState<Family | null>(null)
  const [totalDonations, setTotalDonations] = useState(0)
  const [totalSpent, setTotalSpent] = useState(0)
  const [amount, setAmount] = useState('')
  const [selectedItem, setSelectedItem] = useState('incense')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const loadStats = useCallback(async (familyId: string) => {
    // Load family donations
    const { data: donations } = await supabase
      .from('donations')
      .select('amount')
      .eq('family_id', familyId)

    if (donations) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const typedDonations = donations as any[]
      setTotalDonations(typedDonations.reduce((sum, d) => sum + Number(d.amount), 0))
    }

    // Load family spends
    const { data: spends } = await supabase
      .from('spends')
      .select('amount')
      .eq('family_id', familyId)

    if (spends) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const typedSpends = spends as any[]
      setTotalSpent(typedSpends.reduce((sum, s) => sum + Number(s.amount), 0))
    }
  }, [])

  useEffect(() => {
    async function loadData() {
      // Find Pascal's Family
      const { data: familyData } = await supabase
        .from('families')
        .select('*')
        .eq('name', "Pascal's Family")
        .single()

      if (familyData) {
        const typedFamily = familyData as Family
        setFamily(typedFamily)
        await loadStats(typedFamily.id)
      }
      setLoading(false)
    }

    loadData()
  }, [loadStats])

  const tier = getTier(totalDonations)
  const totalCredits = calculateCredits(totalDonations)
  const availableCredits = calculateAvailableCredits(totalDonations, totalSpent)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!family || !amount) return

    setSubmitting(true)
    setMessage(null)

    try {
      const spendAmount = parseFloat(amount)
      
      if (isNaN(spendAmount) || spendAmount <= 0) {
        setMessage({ type: 'error', text: 'Please enter a valid amount greater than 0' })
        setSubmitting(false)
        return
      }

      if (spendAmount > availableCredits) {
        setMessage({ type: 'error', text: `Insufficient family credits. Available: ฿${availableCredits.toFixed(2)}` })
        setSubmitting(false)
        return
      }

      // Get relative_id from localStorage if available
      const storedName = localStorage.getItem('ep_relative_name')
      let relativeId: string | null = null
      
      if (storedName) {
        const { data: relative } = await supabase
          .from('relatives')
          .select('id')
          .eq('name', storedName)
          .single()
        if (relative) {
          relativeId = (relative as { id: string }).id
        }
      }

      // Create family spend record
      const { error } = await supabase
        .from('spends')
        .insert({
          family_id: family.id,
          relative_id: relativeId,
          deceased_id: null, // Family-level spend
          amount: spendAmount,
        })

      if (error) {
        throw error
      }

      // Refresh stats
      await loadStats(family.id)

      const item = OFFERINGS.find(o => o.id === selectedItem)
      setMessage({
        type: 'success',
        text: `฿${spendAmount.toFixed(2)} credits applied for ${item?.name}. Thank you!`,
      })
      setAmount('')
    } catch (error) {
      console.error('Spend error:', error)
      setMessage({ type: 'error', text: 'Failed to record spend. Please try again.' })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-text-secondary">Loading...</div>
      </div>
    )
  }

  if (!family) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card max-w-md text-center">
          <p className="text-error mb-4">Family not found in the database.</p>
          <p className="text-text-muted text-sm">Please run the SQL migration to seed the data.</p>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen p-6 md:p-10">
      {/* Header */}
      <header className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-gold to-accent-gold-dark flex items-center justify-center">
            <span className="text-bg-primary text-lg">🛒</span>
          </div>
          <div>
            <h1 className="text-2xl font-semibold">Temple Shop</h1>
            <p className="text-text-secondary text-sm">{family.name} — Use family credits</p>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto">
        {/* Family Credit Summary */}
        <div className="card golden-glow mb-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="text-text-muted text-sm mb-1">Family pooled credits</p>
              <h2 className="text-xl font-semibold" style={{ fontFamily: 'var(--font-dm-serif)' }}>
                {family.name}
              </h2>
            </div>
            <span className={`badge ${tier.name === 'Tier 1' ? 'tier-1' : tier.name === 'Tier 2' ? 'tier-2' : 'tier-3'}`}>
              {tier.name} • {tier.displayRate}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="bg-bg-tertiary rounded-xl p-4">
              <p className="text-text-muted text-xs uppercase tracking-wide mb-1">Family Donated</p>
              <p className="text-lg font-semibold text-accent-gold">฿{totalDonations.toLocaleString()}</p>
            </div>
            <div className="bg-bg-tertiary rounded-xl p-4">
              <p className="text-text-muted text-xs uppercase tracking-wide mb-1">Credit Rate</p>
              <p className="text-lg font-semibold">{tier.displayRate}</p>
            </div>
            <div className="bg-bg-tertiary rounded-xl p-4">
              <p className="text-text-muted text-xs uppercase tracking-wide mb-1">Total Credits</p>
              <p className="text-lg font-semibold">฿{totalCredits.toFixed(2)}</p>
            </div>
            <div className="bg-bg-tertiary rounded-xl p-4">
              <p className="text-text-muted text-xs uppercase tracking-wide mb-1">Available</p>
              <p className="text-xl font-bold text-success">฿{availableCredits.toFixed(2)}</p>
            </div>
          </div>

          {totalSpent > 0 && (
            <p className="text-text-muted text-sm">
              Family credits used so far: ฿{totalSpent.toFixed(2)}
            </p>
          )}
        </div>

        {/* Spend Form */}
        <div className="card">
          <h3 className="font-medium mb-4">Apply Family Credits to Purchase</h3>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm text-text-muted mb-2">Offering Type</label>
              <div className="grid grid-cols-5 gap-2">
                {OFFERINGS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedItem(item.id)}
                    className={`py-3 px-2 rounded-lg border text-center transition-all ${
                      selectedItem === item.id
                        ? 'border-accent-gold bg-accent-gold/10'
                        : 'border-border-subtle bg-bg-tertiary hover:border-accent-gold/50'
                    }`}
                  >
                    <div className="text-2xl mb-1">{item.emoji}</div>
                    <div className="text-xs text-text-muted">{item.name.split(' ')[0]}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm text-text-muted mb-2">Credits to Use (THB)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted">฿</span>
                <input
                  type="number"
                  className="input pl-8"
                  placeholder="0.00"
                  min="0.01"
                  max={availableCredits}
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
              <p className="text-text-muted text-xs mt-2">
                Maximum family credits available: ฿{availableCredits.toFixed(2)}
              </p>
            </div>

            {/* Quick amount buttons */}
            {availableCredits > 0 && (
              <div className="flex gap-2 flex-wrap">
                {[10, 25, 50].map((val) => {
                  if (val > availableCredits) return null
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setAmount(val.toFixed(2))}
                      className="py-2 px-4 rounded-lg bg-bg-tertiary border border-border-subtle text-sm hover:border-accent-gold transition-colors"
                    >
                      ฿{val}
                    </button>
                  )
                })}
                <button
                  type="button"
                  onClick={() => setAmount(availableCredits.toFixed(2))}
                  className="py-2 px-4 rounded-lg bg-bg-tertiary border border-border-subtle text-sm hover:border-accent-gold transition-colors"
                >
                  Use All
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !amount || availableCredits <= 0}
              className="btn-primary w-full"
            >
              {submitting ? 'Processing...' : 'Apply Family Credit'}
            </button>
          </form>

          {/* Message */}
          {message && (
            <div
              className={`mt-5 p-4 rounded-lg fade-in ${
                message.type === 'success'
                  ? 'bg-success/10 border border-success/30 text-success'
                  : 'bg-error/10 border border-error/30 text-error'
              }`}
            >
              {message.text}
            </div>
          )}

          {availableCredits <= 0 && (
            <div className="mt-5 p-4 rounded-lg bg-bg-tertiary border border-border-subtle text-text-muted text-sm">
              No family credits available. <Link href="/donate" className="text-accent-gold underline">Make a donation</Link> to earn credits.
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="mt-6 flex justify-center gap-4">
          <Link href="/family/pascal" className="text-accent-gold hover:text-accent-gold-light text-sm underline underline-offset-2">
            Family Dashboard
          </Link>
          <Link href="/tap" className="text-text-muted hover:text-text-primary text-sm">
            Role Select
          </Link>
        </div>
      </div>
    </main>
  )
}

