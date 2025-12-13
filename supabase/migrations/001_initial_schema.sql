-- Eternal Points Database Schema
-- Run this SQL in your Supabase SQL Editor

-- 1. Create deceased table
CREATE TABLE IF NOT EXISTS deceased (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  display_name text,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- 2. Create relatives table
CREATE TABLE IF NOT EXISTS relatives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- 3. Create donations table
CREATE TABLE IF NOT EXISTS donations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  deceased_id uuid NOT NULL REFERENCES deceased(id) ON DELETE CASCADE,
  relative_id uuid REFERENCES relatives(id) ON DELETE SET NULL,
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  created_at timestamptz DEFAULT now()
);

-- 4. Create spends table
CREATE TABLE IF NOT EXISTS spends (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  deceased_id uuid NOT NULL REFERENCES deceased(id) ON DELETE CASCADE,
  relative_id uuid REFERENCES relatives(id) ON DELETE SET NULL,
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_donations_deceased_id ON donations(deceased_id);
CREATE INDEX IF NOT EXISTS idx_donations_relative_id ON donations(relative_id);
CREATE INDEX IF NOT EXISTS idx_donations_created_at ON donations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_spends_deceased_id ON spends(deceased_id);
CREATE INDEX IF NOT EXISTS idx_spends_relative_id ON spends(relative_id);

-- Enable Row Level Security (optional, disabled for demo)
-- ALTER TABLE deceased ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE relatives ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE donations ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE spends ENABLE ROW LEVEL SECURITY;

-- Enable Realtime on donations and spends
ALTER PUBLICATION supabase_realtime ADD TABLE donations;
ALTER PUBLICATION supabase_realtime ADD TABLE spends;

-- Seed 5 deceased people (Pascal is the main demo profile)
INSERT INTO deceased (name, display_name, notes) VALUES
  ('Pascal', 'Pascal Wongcharoen', 'Main demo profile - beloved grandfather'),
  ('Somchai', 'Somchai Prasert', 'Respected elder of the community'),
  ('Rungtiwa', 'Rungtiwa Chaiyaphum', 'Devoted temple supporter'),
  ('Arthit', 'Arthit Suksamran', 'Generous benefactor'),
  ('Suda', 'Suda Nitipatana', 'Kind-hearted grandmother')
ON CONFLICT DO NOTHING;

-- Add some initial donations for Pascal to demonstrate the system
-- First, get Pascal's ID and create some test data
DO $$
DECLARE
  pascal_id uuid;
  relative1_id uuid;
  relative2_id uuid;
BEGIN
  -- Get Pascal's ID
  SELECT id INTO pascal_id FROM deceased WHERE name = 'Pascal' LIMIT 1;
  
  IF pascal_id IS NOT NULL THEN
    -- Create some relatives
    INSERT INTO relatives (name) VALUES ('Nong Mai') RETURNING id INTO relative1_id;
    INSERT INTO relatives (name) VALUES ('Khun Somying') RETURNING id INTO relative2_id;
    
    -- Add some initial donations for Pascal
    INSERT INTO donations (deceased_id, relative_id, amount, created_at) VALUES
      (pascal_id, relative1_id, 500, now() - interval '7 days'),
      (pascal_id, relative2_id, 1000, now() - interval '5 days'),
      (pascal_id, relative1_id, 250, now() - interval '3 days'),
      (pascal_id, relative2_id, 500, now() - interval '1 day');
  END IF;
END $$;



