'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { getTier, calculateCredits, calculateAvailableCredits } from '@/lib/tiers'
import type { Deceased } from '@/lib/database.types'
import Link from 'next/link'

export default function ShopPage() {
  const [pascal, setPascal] = useState<Deceased | null>(null)
  const [totalDonations, setTotalDonations] = useState(0)
  const [totalSpent, setTotalSpent] = useState(0)
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const loadStats = async (pascalId: string) => {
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
  }

  useEffect(() => {
    async function loadData() {
      const { data } = await supabase
        .from('deceased')
        .select('*')
        .eq('name', 'Pascal')
        .single()

      if (data) {
        const typedData = data as Deceased
        setPascal(typedData)
        await loadStats(typedData.id)
      }
      setLoading(false)
    }

    loadData()
  }, [])

  const tier = getTier(totalDonations)
  const totalCredits = calculateCredits(totalDonations)
  const availableCredits = calculateAvailableCredits(totalDonations, totalSpent)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pascal || !amount) return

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
        setMessage({ type: 'error', text: `Insufficient credits. You have ฿${availableCredits.toFixed(2)} available.` })
        setSubmitting(false)
        return
      }

      // Create spend record
      const { error } = await supabase
        .from('spends')
        .insert({
          deceased_id: pascal.id,
          amount: spendAmount,
        })

      if (error) {
        throw error
      }

      // Refresh stats
      await loadStats(pascal.id)

      setMessage({
        type: 'success',
        text: `Spend recorded! ฿${spendAmount.toFixed(2)} credits applied to your purchase.`,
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

  if (!pascal) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card max-w-md text-center">
          <p className="text-error mb-4">Pascal not found in the database.</p>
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
            <p className="text-text-secondary text-sm">Use credits for offerings</p>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto">
        {/* Pascal Credit Summary */}
        <div className="card golden-glow mb-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="text-text-muted text-sm mb-1">Credits for</p>
              <h2 className="text-xl font-semibold" style={{ fontFamily: 'var(--font-dm-serif)' }}>
                {pascal.display_name || pascal.name}
              </h2>
            </div>
            <span className={`badge ${tier.name === 'Tier 1' ? 'tier-1' : tier.name === 'Tier 2' ? 'tier-2' : 'tier-3'}`}>
              {tier.name} • {tier.displayRate}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="bg-bg-tertiary rounded-xl p-4">
              <p className="text-text-muted text-xs uppercase tracking-wide mb-1">Total Donated</p>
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
              <p className="text-lg font-semibold text-success">฿{availableCredits.toFixed(2)}</p>
            </div>
          </div>

          {totalSpent > 0 && (
            <p className="text-text-muted text-sm">
              Credits used so far: ฿{totalSpent.toFixed(2)}
            </p>
          )}
        </div>

        {/* Spend Form */}
        <div className="card">
          <h3 className="font-medium mb-4">Apply Credits to Purchase</h3>
          
          <form onSubmit={handleSubmit} className="space-y-5">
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
                Maximum: ฿{availableCredits.toFixed(2)}
              </p>
            </div>

            {/* Quick amount buttons */}
            {availableCredits > 0 && (
              <div className="flex gap-2 flex-wrap">
                {[10, 25, 50, availableCredits].map((val, idx) => {
                  if (val > availableCredits && idx < 3) return null
                  const displayVal = idx === 3 ? availableCredits : val
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setAmount(displayVal.toFixed(2))}
                      className="py-2 px-4 rounded-lg bg-bg-tertiary border border-border-subtle text-sm hover:border-accent-gold transition-colors"
                    >
                      {idx === 3 ? 'Use All' : `฿${displayVal}`}
                    </button>
                  )
                })}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !amount || availableCredits <= 0}
              className="btn-primary w-full"
            >
              {submitting ? 'Processing...' : 'Apply Credit for Purchase'}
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
              No credits available. <Link href="/pascal" className="text-accent-gold underline">Make a donation</Link> to earn credits.
            </div>
          )}
        </div>

        {/* Back link */}
        <div className="mt-6 text-center">
          <Link href="/" className="text-accent-gold hover:text-accent-gold-light text-sm underline underline-offset-2">
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    </main>
  )
}

