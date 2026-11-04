-- ==============================================================
-- TARANG 4.0 — Supabase PostgreSQL Database Setup
-- Run this script in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/_/sql
-- ==============================================================

-- 1. Create registrations table
CREATE TABLE IF NOT EXISTS registrations (
  id BIGSERIAL PRIMARY KEY,
  "regId" TEXT UNIQUE NOT NULL,
  "timestamp" TEXT,
  "createdAt" TIMESTAMPTZ DEFAULT NOW(),
  "sportTitle" TEXT NOT NULL,
  "category" TEXT DEFAULT 'Boys',
  "isTeamGame" BOOLEAN DEFAULT FALSE,
  "teamName" TEXT DEFAULT '',
  "name" TEXT NOT NULL,
  "rollNo" TEXT DEFAULT '',
  "department" TEXT DEFAULT 'General',
  "year" TEXT DEFAULT '1st Year',
  "email" TEXT DEFAULT '',
  "phone" TEXT DEFAULT '',
  "venue" TEXT DEFAULT 'Campus Grounds',
  "teamSize" TEXT DEFAULT 'Individual',
  "shirtSize" TEXT DEFAULT 'L',
  "compiledRoster" JSONB DEFAULT '[]'::jsonb,
  "selectedSubEvents" JSONB DEFAULT '[]'::jsonb
);

-- Make sure shirtSize column exists if upgrading existing table
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS "shirtSize" TEXT DEFAULT 'L';

-- 2. Create participants table (for participant portal accounts)
CREATE TABLE IF NOT EXISTS participants (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  "rollNo" TEXT UNIQUE NOT NULL,
  department TEXT DEFAULT 'CSE',
  year TEXT DEFAULT '1st Year',
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  password TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create indexes for high-speed searches and filters
CREATE INDEX IF NOT EXISTS idx_registrations_sport ON registrations("sportTitle");
CREATE INDEX IF NOT EXISTS idx_registrations_category ON registrations("category");
CREATE INDEX IF NOT EXISTS idx_registrations_rollno ON registrations("rollNo");
CREATE INDEX IF NOT EXISTS idx_participants_rollno ON participants("rollNo");
CREATE INDEX IF NOT EXISTS idx_participants_email ON participants("email");

-- Prevent duplicate registrations for the same sport by the same student (Roll Number)
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_sport_rollno 
  ON registrations (LOWER(TRIM("sportTitle")), LOWER(TRIM("rollNo"))) 
  WHERE "rollNo" IS NOT NULL AND TRIM("rollNo") != '';

-- 4. Enable Row Level Security (RLS) and allow public read/write access
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if re-running
DROP POLICY IF EXISTS "Public full access to registrations" ON registrations;
DROP POLICY IF EXISTS "Public full access to participants" ON participants;

-- Create open policies so anon key can perform festival registrations and logins
CREATE POLICY "Public full access to registrations" 
  ON registrations FOR ALL 
  USING (true) 
  WITH CHECK (true);

CREATE POLICY "Public full access to participants" 
  ON participants FOR ALL 
  USING (true) 
  WITH CHECK (true);

-- 5. Seed Initial Festival Registrations
INSERT INTO registrations (
  "regId", "timestamp", "sportTitle", "category", "isTeamGame", 
  "name", "rollNo", "department", "year", "email", "phone", 
  "venue", "teamSize", "teamName", "compiledRoster", "selectedSubEvents"
) VALUES 
(
  'TRNG-104928',
  '28/10/2026, 04:30:15 PM',
  'Push-Ups',
  'Boys',
  false,
  'Aman Raj',
  '23105128014',
  'Computer Science & Engineering (CSE)',
  '2nd Year',
  'aman.cse23@gecvaishali.ac.in',
  '9876543210',
  'Student Activity Center (SAC) / Central Stage',
  'Individual (Repetition Challenge)',
  '',
  '[]'::jsonb,
  '[]'::jsonb
),
(
  'TRNG-205831',
  '28/10/2026, 05:12:44 PM',
  'Cricket',
  'Boys',
  true,
  'Vikash Kumar',
  '22105128008',
  'Civil Engineering (CE)',
  '3rd Year',
  'vikash.ce22@gecvaishali.ac.in',
  '9835123456',
  'Main Cricket Ground',
  '11 Players + 4 Substitutes',
  'Vaishali Royal Strikers',
  '[
    {"name": "Vikash Kumar", "rollNo": "22105128008", "role": "Team Captain & Leader", "isLeader": true},
    {"name": "Rohit Raj", "rollNo": "22105128012", "role": "Vice Captain"},
    {"name": "Sumit Sharma", "rollNo": "22105128019", "role": "Wicket Keeper"},
    {"name": "Amit Verma", "rollNo": "22105128022", "role": "Opening Batsman"},
    {"name": "Ritesh Singh", "rollNo": "22105128025", "role": "All-Rounder"},
    {"name": "Pankaj Kumar", "rollNo": "22105128031", "role": "Fast Bowler"},
    {"name": "Deepak Yadav", "rollNo": "22105128038", "role": "Spin Bowler"},
    {"name": "Alok Ranjan", "rollNo": "22105128042", "role": "Batsman"},
    {"name": "Saurav Jha", "rollNo": "22105128047", "role": "Batsman"},
    {"name": "Manish Kumar", "rollNo": "22105128051", "role": "Bowler"},
    {"name": "Praveen Ray", "rollNo": "22105128055", "role": "Bowler"}
  ]'::jsonb,
  '[]'::jsonb
),
(
  'TRNG-309142',
  '29/10/2026, 09:45:10 AM',
  'Badminton',
  'Girls',
  false,
  'Pooja Kumari',
  '24105128009',
  'Electrical Engineering (EE)',
  '1st Year',
  'pooja.ee24@gecvaishali.ac.in',
  '9431098765',
  'Indoor Badminton Arena',
  'Singles & Doubles',
  '',
  '[]'::jsonb,
  '[]'::jsonb
)
ON CONFLICT ("regId") DO NOTHING;
