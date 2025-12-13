'use client'

import Link from 'next/link'

const FLOW_STEPS = [
  { icon: '📱', title: 'Tap NFC', desc: 'At urn or cabinet' },
  { icon: '👤', title: 'Choose Role', desc: 'Family, Staff, Shop' },
  { icon: '💰', title: 'Donate or Spend', desc: 'Under loved one\'s name' },
  { icon: '✨', title: 'Credits Update', desc: 'In real time' },
]

const BENEFICIARIES = [
  {
    icon: '👨‍👩‍👧',
    title: 'Families',
    points: [
      'Easy donations under loved one\'s name',
      'Earn credits for future offerings',
      'Track all donations in one place',
    ],
  },
  {
    icon: '🏛️',
    title: 'Temple',
    points: [
      'Digital record of all donations',
      'Real-time dashboard for staff',
      'Encourage repeat visits',
    ],
  },
  {
    icon: '🛒',
    title: 'Temple Shops',
    points: [
      'Accept credits as payment',
      'Increase sales of offerings',
      'Simple credit redemption',
    ],
  },
]

const TIERS = [
  { name: 'Tier 1', range: '฿0 – ฿999', rate: '2%', color: '#a0a0a0' },
  { name: 'Tier 2', range: '฿1,000 – ฿4,999', rate: '5%', color: '#d4af37' },
  { name: 'Tier 3', range: '฿5,000+', rate: '10%', color: '#ffd700' },
]

const DEMO_LINKS = [
  { label: 'Dashboard', href: '/', desc: 'Temple staff view' },
  { label: 'Donate', href: '/donate', desc: 'Family donation page' },
  { label: 'Temple Shop', href: '/shop', desc: 'Use family credits' },
  { label: 'Family NFC Card', href: '/card', desc: 'Family credit balance' },
  { label: 'NFC Tap', href: '/tap', desc: 'Role selection' },
  { label: 'Family View', href: '/family/pascal', desc: 'Pooled credits + charts' },
]

export default function AboutPage() {
  return (
    <main className="min-h-screen p-6 md:p-10 max-w-5xl mx-auto">
      {/* Hero */}
      <header className="text-center mb-16">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-accent-gold to-accent-gold-dark flex items-center justify-center golden-glow">
          <span className="text-4xl">✦</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold mb-4" style={{ fontFamily: 'var(--font-dm-serif)' }}>
          Eternal Points
        </h1>
        <p className="text-xl text-accent-gold mb-4">
          A place-based merit ledger for Thai temples
        </p>
        <p className="text-text-secondary max-w-xl mx-auto">
          Families donate under a deceased person's name. A small % returns as credits 
          to reduce the cost of offerings next time.
        </p>
      </header>

      {/* Flow Diagram */}
      <section className="mb-16">
        <h2 className="text-2xl font-semibold text-center mb-8">How It Works</h2>
        <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-2">
          {FLOW_STEPS.map((step, i) => (
            <div key={i} className="flex items-center">
              <div className="card text-center p-6 w-40 hover:border-accent-gold transition-colors">
                <div className="text-4xl mb-3">{step.icon}</div>
                <h3 className="font-semibold text-lg mb-1">{step.title}</h3>
                <p className="text-text-muted text-sm">{step.desc}</p>
              </div>
              {i < FLOW_STEPS.length - 1 && (
                <div className="text-accent-gold text-3xl mx-2 rotate-90 md:rotate-0">→</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Who Benefits */}
      <section className="mb-16">
        <h2 className="text-2xl font-semibold text-center mb-8">Who Benefits?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BENEFICIARIES.map((b, i) => (
            <div key={i} className="card card-hover">
              <div className="text-5xl mb-4">{b.icon}</div>
              <h3 className="text-xl font-semibold mb-4">{b.title}</h3>
              <ul className="space-y-2">
                {b.points.map((point, j) => (
                  <li key={j} className="flex items-start gap-2 text-text-secondary text-sm">
                    <span className="text-accent-gold">✓</span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Tier System */}
      <section className="mb-16">
        <h2 className="text-2xl font-semibold text-center mb-8">How Points Work</h2>
        <div className="card max-w-2xl mx-auto">
          <p className="text-center text-text-secondary mb-6">
            The more you donate, the higher your cashback rate
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TIERS.map((tier, i) => (
              <div 
                key={i} 
                className="bg-bg-tertiary rounded-xl p-5 text-center border-2 transition-all hover:scale-105"
                style={{ borderColor: tier.color }}
              >
                <div 
                  className="text-4xl font-bold mb-2"
                  style={{ color: tier.color }}
                >
                  {tier.rate}
                </div>
                <div className="font-semibold mb-1">{tier.name}</div>
                <div className="text-text-muted text-sm">{tier.range}</div>
              </div>
            ))}
          </div>
          <div className="mt-6 text-center">
            <div className="inline-flex items-center gap-2 bg-bg-tertiary rounded-lg px-4 py-2 text-sm">
              <span>📐</span>
              <span className="text-text-muted">Credits = Total Donated × Tier Rate</span>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Flow */}
      <section className="mb-16">
        <h2 className="text-2xl font-semibold text-center mb-8">Demo Flow</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
          {DEMO_LINKS.map((link, i) => (
            <Link
              key={i}
              href={link.href}
              className="card card-hover text-center p-4 group"
            >
              <div className="font-semibold text-accent-gold group-hover:text-accent-gold-light transition-colors">
                {link.label}
              </div>
              <div className="text-text-muted text-xs mt-1">{link.desc}</div>
              <div className="text-text-muted text-xs mt-2 font-mono">{link.href}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Ethical Note */}
      <section className="mb-10">
        <div className="card bg-bg-tertiary border-dashed max-w-2xl mx-auto text-center">
          <div className="text-2xl mb-3">🙏</div>
          <h3 className="font-semibold mb-2">Ethical Note</h3>
          <p className="text-text-secondary text-sm">
            Donations remain donations. Credits can only be used for offerings and temple items.
            This system encourages merit-making, not profit.
          </p>
        </div>
      </section>

      {/* CTA */}
      <div className="text-center">
        <Link href="/tap" className="btn-primary inline-block text-lg px-8 py-4">
          Try the Demo →
        </Link>
      </div>
    </main>
  )
}

