-- Update names and add donations for all deceased
-- Run this in Supabase SQL Editor AFTER the initial migration

-- Update names (keeping Pascal, changing the other 4)
UPDATE deceased SET name = 'Louna', display_name = 'Louna Beaumont', notes = 'Cherished mother and artist' WHERE name = 'Somchai';
UPDATE deceased SET name = 'Valencio', display_name = 'Valencio Cruz', notes = 'Beloved father and mentor' WHERE name = 'Rungtiwa';
UPDATE deceased SET name = 'Swar', display_name = 'Swar Thongprasert', notes = 'Devoted grandmother' WHERE name = 'Arthit';
UPDATE deceased SET name = 'Jackie', display_name = 'Jackie Chen', notes = 'Generous community leader' WHERE name = 'Suda';

-- Add donations for all deceased people
DO $$
DECLARE
  louna_id uuid;
  valencio_id uuid;
  swar_id uuid;
  jackie_id uuid;
  rel1_id uuid;
  rel2_id uuid;
  rel3_id uuid;
  rel4_id uuid;
BEGIN
  -- Get IDs
  SELECT id INTO louna_id FROM deceased WHERE name = 'Louna' LIMIT 1;
  SELECT id INTO valencio_id FROM deceased WHERE name = 'Valencio' LIMIT 1;
  SELECT id INTO swar_id FROM deceased WHERE name = 'Swar' LIMIT 1;
  SELECT id INTO jackie_id FROM deceased WHERE name = 'Jackie' LIMIT 1;

  -- Create more relatives
  INSERT INTO relatives (name) VALUES ('Marie') RETURNING id INTO rel1_id;
  INSERT INTO relatives (name) VALUES ('Thomas') RETURNING id INTO rel2_id;
  INSERT INTO relatives (name) VALUES ('Sofia') RETURNING id INTO rel3_id;
  INSERT INTO relatives (name) VALUES ('David') RETURNING id INTO rel4_id;

  -- Add donations for Louna (total: 3,500 = Tier 2)
  IF louna_id IS NOT NULL THEN
    INSERT INTO donations (deceased_id, relative_id, amount, created_at) VALUES
      (louna_id, rel1_id, 1000, now() - interval '10 days'),
      (louna_id, rel2_id, 1500, now() - interval '6 days'),
      (louna_id, rel1_id, 500, now() - interval '4 days'),
      (louna_id, rel2_id, 500, now() - interval '2 days');
  END IF;

  -- Add donations for Valencio (total: 6,200 = Tier 3)
  IF valencio_id IS NOT NULL THEN
    INSERT INTO donations (deceased_id, relative_id, amount, created_at) VALUES
      (valencio_id, rel3_id, 2000, now() - interval '14 days'),
      (valencio_id, rel4_id, 2000, now() - interval '8 days'),
      (valencio_id, rel3_id, 1200, now() - interval '5 days'),
      (valencio_id, rel4_id, 1000, now() - interval '1 day');
  END IF;

  -- Add donations for Swar (total: 800 = Tier 1)
  IF swar_id IS NOT NULL THEN
    INSERT INTO donations (deceased_id, relative_id, amount, created_at) VALUES
      (swar_id, rel1_id, 300, now() - interval '12 days'),
      (swar_id, rel3_id, 250, now() - interval '7 days'),
      (swar_id, rel1_id, 250, now() - interval '3 days');
  END IF;

  -- Add donations for Jackie (total: 4,800 = Tier 2)
  IF jackie_id IS NOT NULL THEN
    INSERT INTO donations (deceased_id, relative_id, amount, created_at) VALUES
      (jackie_id, rel2_id, 1500, now() - interval '20 days'),
      (jackie_id, rel4_id, 1500, now() - interval '15 days'),
      (jackie_id, rel2_id, 1000, now() - interval '9 days'),
      (jackie_id, rel4_id, 800, now() - interval '4 days');
  END IF;

  -- Add some spends to show credits being used
  IF louna_id IS NOT NULL THEN
    INSERT INTO spends (deceased_id, amount, created_at) VALUES
      (louna_id, 50, now() - interval '1 day');
  END IF;

  IF valencio_id IS NOT NULL THEN
    INSERT INTO spends (deceased_id, amount, created_at) VALUES
      (valencio_id, 100, now() - interval '2 days');
  END IF;

END $$;

