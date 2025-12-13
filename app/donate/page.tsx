'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Deceased, Family } from '@/lib/database.types'
import Link from 'next/link'

export default function DonatePage() {
  const [family, setFamily] = useState<Family | null>(null)
  const [familyMembers, setFamilyMembers] = useState<Deceased[]>([])
  const [relativeName, setRelativeName] = useState('')
  const [selectedDeceased, setSelectedDeceased] = useState<string>('')
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    // Load stored relative name
    const stored = localStorage.getItem('ep_relative_name')
    if (stored) {
      setRelativeName(stored)
    }

    async function loadFamily() {
      // Find Pascal's Family
      const { data: familyData } = await supabase
        .from('families')
        .select('*')
        .eq('name', "Pascal's Family")
        .single()

      if (familyData) {
        const typedFamily = familyData as Family
        setFamily(typedFamily)

        // Get family members
        const { data: membersData } = await supabase
          .from('family_members')
          .select('deceased_id, deceased(*)')
          .eq('family_id', typedFamily.id)

        if (membersData) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const members = membersData.map((m: any) => m.deceased as Deceased).filter(Boolean)
          setFamilyMembers(members)
          // Pre-select first member (usually Pascal)
          if (members.length > 0) {
            setSelectedDeceased(members[0].id)
          }
        }
      }
      setLoading(false)
    }

    loadFamily()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!family || !relativeName.trim() || !amount || !selectedDeceased) return

    setSubmitting(true)
    setMessage(null)

    try {
      const donationAmount = parseFloat(amount)
      if (isNaN(donationAmount) || donationAmount <= 0) {
        setMessage({ type: 'error', text: 'Please enter a valid amount greater than 0' })
        setSubmitting(false)
        return
      }

      // Store relative name for future use
      localStorage.setItem('ep_relative_name', relativeName.trim())

      // Find or create relative
      let relativeId: string

      const { data: existingRelative } = await supabase
        .from('relatives')
        .select('id')
        .eq('name', relativeName.trim())
        .single()

      if (existingRelative) {
        relativeId = (existingRelative as { id: string }).id
      } else {
        const { data: newRelative, error: relativeError } = await supabase
          .from('relatives')
          .insert({ name: relativeName.trim() })
          .select('id')
          .single()

        if (relativeError || !newRelative) {
          throw new Error('Failed to create relative')
        }
        relativeId = (newRelative as { id: string }).id
      }

      // Create donation with family_id
      const { error: donationError } = await supabase
        .from('donations')
        .insert({
          deceased_id: selectedDeceased,
          family_id: family.id,
          relative_id: relativeId,
          amount: donationAmount,
        })

      if (donationError) {
        throw donationError
      }

      const selectedMember = familyMembers.find(m => m.id === selectedDeceased)
      setMessage({
        type: 'success',
        text: `Donation of ฿${donationAmount.toLocaleString()} for ${selectedMember?.display_name || selectedMember?.name} saved! Credits added to family pool.`,
      })
      setAmount('')
    } catch (error) {
      console.error('Donation error:', error)
      setMessage({ type: 'error', text: 'Failed to save donation. Please try again.' })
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
    <main className="min-h-screen p-6 md:p-10 flex flex-col items-center justify-center">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-accent-gold to-accent-gold-dark flex items-center justify-center golden-glow">
            <span className="text-bg-primary text-2xl">☸</span>
          </div>
          <h1 className="text-2xl font-semibold mb-2" style={{ fontFamily: 'var(--font-dm-serif)' }}>
            Donate for {family.name}
          </h1>
          <p className="text-text-secondary text-sm">
            Make a donation in honor of a family member. Credits are pooled for the whole family.
          </p>
        </div>

        {/* Donation Form */}
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm text-text-muted mb-2">Your Name</label>
              <input
                type="text"
                className="input"
                placeholder="Enter your name"
                value={relativeName}
                onChange={(e) => setRelativeName(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm text-text-muted mb-2">Donate in honor of</label>
              <select
                className="input"
                value={selectedDeceased}
                onChange={(e) => setSelectedDeceased(e.target.value)}
                required
              >
                <option value="">Select a family member</option>
                {familyMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.display_name || member.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-text-muted mb-2">Donation Amount (THB)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted">฿</span>
                <input
                  type="number"
                  className="input pl-8"
                  placeholder="0.00"
                  min="1"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Quick amount buttons */}
            <div className="flex gap-2">
              {[100, 500, 1000, 2000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmount(val.toString())}
                  className="flex-1 py-2 px-3 rounded-lg bg-bg-tertiary border border-border-subtle text-sm hover:border-accent-gold transition-colors"
                >
                  ฿{val.toLocaleString()}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={submitting || !relativeName.trim() || !amount || !selectedDeceased}
              className="btn-primary w-full"
            >
              {submitting ? 'Processing...' : 'Donate'}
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
        </div>

        {/* Info */}
        <div className="mt-6 text-center">
          <p className="text-text-muted text-xs mb-3">
            Family credits: 2% (Tier 1), 5% (Tier 2), or 10% (Tier 3) based on total family donations.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/family/pascal" className="text-accent-gold hover:text-accent-gold-light text-sm underline underline-offset-2">
              ← Family Dashboard
            </Link>
            <Link href="/tap" className="text-text-muted hover:text-text-primary text-sm">
              Role Select
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}

