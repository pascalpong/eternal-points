'use client'

import Link from 'next/link'

const ROLES = [
  {
    icon: '👨‍💼',
    title: 'Temple Staff',
    desc: 'Access the dashboard',
    href: '/',
    color: 'from-blue-500 to-blue-700',
  },
  {
    icon: '🛒',
    title: 'Offering Shop',
    desc: 'Process family credits',
    href: '/shop',
    color: 'from-green-500 to-green-700',
  },
  {
    icon: '👨‍👩‍👧',
    title: "Pascal's Family",
    desc: 'Donate & view pooled credits',
    href: '/family/pascal',
    color: 'from-amber-500 to-amber-700',
  },
  {
    icon: '💳',
    title: 'Family NFC Card',
    desc: 'View family credit balance',
    href: '/card',
    color: 'from-purple-500 to-purple-700',
  },
]

export default function TapPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-accent-gold to-accent-gold-dark flex items-center justify-center golden-glow animate-pulse">
          <span className="text-2xl">📱</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ fontFamily: 'var(--font-dm-serif)' }}>
          Eternal Points
        </h1>
        <p className="text-text-secondary text-lg">Choose who you are</p>
      </div>

      {/* Role Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-lg">
        {ROLES.map((role, i) => (
          <Link
            key={i}
            href={role.href}
            className="group relative overflow-hidden rounded-2xl p-6 bg-bg-secondary border border-border-subtle hover:border-accent-gold transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
          >
            {/* Gradient overlay on hover */}
            <div 
              className={`absolute inset-0 bg-gradient-to-br ${role.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}
            />
            
            <div className="relative z-10 text-center">
              <div className="text-5xl mb-3">{role.icon}</div>
              <h2 className="text-xl font-semibold mb-1">{role.title}</h2>
              <p className="text-text-muted text-sm">{role.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Footer links */}
      <div className="mt-12 flex gap-6 text-sm">
        <Link href="/about" className="text-accent-gold hover:text-accent-gold-light underline underline-offset-2">
          Learn more
        </Link>
        <span className="text-text-muted">•</span>
        <Link href="/donate" className="text-text-muted hover:text-text-primary">
          Donate
        </Link>
      </div>

      {/* NFC hint */}
      <div className="mt-8 text-center text-text-muted text-xs flex items-center gap-2">
        <span className="w-6 h-6 rounded-full border border-border-subtle flex items-center justify-center">
          📍
        </span>
        <span>NFC tap detected at Pascal's Family memorial</span>
      </div>
    </main>
  )
}
