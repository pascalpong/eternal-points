-- Family Accounts Migration
-- Run this SQL in Supabase SQL Editor AFTER previous migrations

-- 1. Create families table
CREATE TABLE IF NOT EXISTS families (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- 2. Create family_members linking table
CREATE TABLE IF NOT EXISTS family_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  deceased_id uuid NOT NULL REFERENCES deceased(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(family_id, deceased_id)
);

-- 3. Add family_id to donations
ALTER TABLE donations ADD COLUMN IF NOT EXISTS family_id uuid REFERENCES families(id) ON DELETE CASCADE;

-- 4. Add family_id to spends (deceased_id can be null for family-level spends)
ALTER TABLE spends ADD COLUMN IF NOT EXISTS family_id uuid REFERENCES families(id) ON DELETE CASCADE;
ALTER TABLE spends ALTER COLUMN deceased_id DROP NOT NULL;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_family_members_family_id ON family_members(family_id);
CREATE INDEX IF NOT EXISTS idx_family_members_deceased_id ON family_members(deceased_id);
CREATE INDEX IF NOT EXISTS idx_donations_family_id ON donations(family_id);
CREATE INDEX IF NOT EXISTS idx_spends_family_id ON spends(family_id);

-- Enable realtime on families and family_members
ALTER PUBLICATION supabase_realtime ADD TABLE families;
ALTER PUBLICATION supabase_realtime ADD TABLE family_members;

-- Seed data: Create Pascal's Family and link deceased members
DO $$
DECLARE
  family_id uuid;
  pascal_id uuid;
  louna_id uuid;
  valencio_id uuid;
BEGIN
  -- Create Pascal's Family
  INSERT INTO families (name) VALUES ('Pascal''s Family') RETURNING id INTO family_id;
  
  -- Get deceased IDs
  SELECT id INTO pascal_id FROM deceased WHERE name = 'Pascal' LIMIT 1;
  SELECT id INTO louna_id FROM deceased WHERE name = 'Louna' LIMIT 1;
  SELECT id INTO valencio_id FROM deceased WHERE name = 'Valencio' LIMIT 1;
  
  -- If Louna doesn't exist (old seed data), try other names
  IF louna_id IS NULL THEN
    SELECT id INTO louna_id FROM deceased WHERE name = 'Somchai' LIMIT 1;
  END IF;
  
  IF valencio_id IS NULL THEN
    SELECT id INTO valencio_id FROM deceased WHERE name = 'Rungtiwa' LIMIT 1;
  END IF;
  
  -- Link Pascal to the family
  IF pascal_id IS NOT NULL THEN
    INSERT INTO family_members (family_id, deceased_id) VALUES (family_id, pascal_id);
    
    -- Update existing Pascal donations to include family_id
    UPDATE donations SET family_id = family_id WHERE deceased_id = pascal_id AND donations.family_id IS NULL;
    
    -- Update existing Pascal spends to include family_id
    UPDATE spends SET family_id = family_id WHERE deceased_id = pascal_id AND spends.family_id IS NULL;
  END IF;
  
  -- Link Louna (or Somchai) to the family
  IF louna_id IS NOT NULL THEN
    INSERT INTO family_members (family_id, deceased_id) VALUES (family_id, louna_id)
    ON CONFLICT (family_id, deceased_id) DO NOTHING;
    
    -- Update existing donations
    UPDATE donations SET family_id = family_id WHERE deceased_id = louna_id AND donations.family_id IS NULL;
  END IF;
  
  -- Link Valencio (or Rungtiwa) to the family
  IF valencio_id IS NOT NULL THEN
    INSERT INTO family_members (family_id, deceased_id) VALUES (family_id, valencio_id)
    ON CONFLICT (family_id, deceased_id) DO NOTHING;
    
    -- Update existing donations
    UPDATE donations SET family_id = family_id WHERE deceased_id = valencio_id AND donations.family_id IS NULL;
  END IF;
  
END $$;

-- Update any remaining donations/spends that don't have family_id
-- (Link them to Pascal's Family if they belong to a family member)
UPDATE donations d
SET family_id = fm.family_id
FROM family_members fm
WHERE d.deceased_id = fm.deceased_id AND d.family_id IS NULL;

UPDATE spends s
SET family_id = fm.family_id
FROM family_members fm
WHERE s.deceased_id = fm.deceased_id AND s.family_id IS NULL;

