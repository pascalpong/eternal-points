# Eternal Points

A loyalty/points system for deceased people in temples. Families donate money under the name of a deceased relative and earn cashback credits that can be used as discounts when buying offerings in the temple shop.

## Features

- **Dashboard** (`/`) - Temple staff view with all deceased people and Pascal's live donation feed
- **Donation Page** (`/pascal`) - Relatives can donate in honor of Pascal
- **Shop Page** (`/shop/pascal`) - Use earned credits to pay for temple offerings
- **NFC Card Page** (`/card/pascal`) - Quick credit balance view (simulates NFC card tap)

## Tech Stack

- Next.js 16 with App Router
- TypeScript
- Supabase (Postgres + Realtime)
- Tailwind CSS v4

## Setup

### 1. Environment Variables

Create a `.env.local` file with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 2. Database Setup

Run the SQL migration in your Supabase SQL Editor. The file is at:

```
supabase/migrations/001_initial_schema.sql
```

This will:
- Create the `deceased`, `relatives`, `donations`, and `spends` tables
- Enable Realtime on `donations` and `spends`
- Seed 5 deceased people (including Pascal as the main demo)
- Add some initial test donations for Pascal

### 3. Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the dashboard.

## Demo Flow

1. **Open the Dashboard** (`http://localhost:3000`)
   - See all 5 deceased people
   - See Pascal's live panel with stats and donation feed

2. **Open `/pascal` in another tab**
   - Enter your name and a donation amount
   - Click "Donate for Pascal"
   - Watch the donation appear in real-time on the dashboard!

3. **Open `/shop/pascal`**
   - See Pascal's credit balance
   - Use credits to "pay" for offerings
   - Watch available credits decrease

4. **Open `/card/pascal`**
   - See a card-like view of Pascal's credit balance
   - This simulates what you'd see when tapping an NFC card

## Cashback Tiers

Credits are earned based on total donations:

| Tier | Total Donations | Cashback Rate |
|------|-----------------|---------------|
| Tier 1 | ฿0 – ฿999 | 2% |
| Tier 2 | ฿1,000 – ฿4,999 | 5% |
| Tier 3 | ฿5,000+ | 10% |

## Project Structure

```
├── app/
│   ├── page.tsx              # Dashboard
│   ├── pascal/page.tsx       # Donation page
│   ├── shop/pascal/page.tsx  # Shop credit usage
│   ├── card/pascal/page.tsx  # NFC card view
│   ├── layout.tsx
│   └── globals.css
├── lib/
│   ├── supabase.ts           # Supabase client
│   ├── database.types.ts     # TypeScript types
│   └── tiers.ts              # Cashback tier logic
└── supabase/
    └── migrations/
        └── 001_initial_schema.sql
```
