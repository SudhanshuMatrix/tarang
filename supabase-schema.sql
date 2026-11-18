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

-- 2.5. Create jersey_orders table (for official tournament jersey purchases & payment verification)
CREATE TABLE IF NOT EXISTS jersey_orders (
  id BIGSERIAL PRIMARY KEY,
  "orderId" TEXT UNIQUE NOT NULL,
  "timestamp" TEXT,
  "createdAt" TIMESTAMPTZ DEFAULT NOW(),
  name TEXT NOT NULL,
  "rollNo" TEXT NOT NULL,
  department TEXT DEFAULT 'General',
  category TEXT DEFAULT 'Boys',
  year TEXT DEFAULT '1st Year',
  phone TEXT NOT NULL,
  email TEXT DEFAULT '',
  "jerseySize" TEXT NOT NULL DEFAULT 'L',
  "jerseyName" TEXT NOT NULL,
  "jerseyNumber" TEXT NOT NULL,
  "transactionId" TEXT UNIQUE NOT NULL,
  "paymentApp" TEXT DEFAULT 'PhonePe',
  "screenshotUrl" TEXT,
  amount NUMERIC DEFAULT 399,
  "paymentStatus" TEXT DEFAULT 'Pending',
  "verificationNote" TEXT DEFAULT '',
  "verifiedBy" TEXT DEFAULT '',
  "verifiedAt" TIMESTAMPTZ
);

-- Make sure newly added columns exist if altering existing table
ALTER TABLE jersey_orders ADD COLUMN IF NOT EXISTS "verificationNote" TEXT DEFAULT '';
ALTER TABLE jersey_orders ADD COLUMN IF NOT EXISTS "verifiedBy" TEXT DEFAULT '';
ALTER TABLE jersey_orders ADD COLUMN IF NOT EXISTS "verifiedAt" TIMESTAMPTZ;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS "jerseyNumber" TEXT DEFAULT '';
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS "jerseyName" TEXT DEFAULT '';
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS "transactionId" TEXT DEFAULT '';
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS "paymentScreenshot" TEXT DEFAULT '';
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS "paymentStatus" TEXT DEFAULT 'Unpaid';

-- 2.6. Create site_settings table (for platform toggles: maintenance mode, jersey purchase, event registration)
CREATE TABLE IF NOT EXISTS site_settings (
  id TEXT PRIMARY KEY DEFAULT 'global',
  "maintenanceMode" BOOLEAN DEFAULT FALSE,
  "jerseyPurchase" BOOLEAN DEFAULT TRUE,
  "eventRegistration" BOOLEAN DEFAULT TRUE,
  "updatedAt" TIMESTAMPTZ DEFAULT NOW(),
  "updatedBy" TEXT DEFAULT 'admin'
);

INSERT INTO site_settings (id, "maintenanceMode", "jerseyPurchase", "eventRegistration")
VALUES ('global', FALSE, TRUE, TRUE)
ON CONFLICT (id) DO NOTHING;

-- 3. Create indexes for high-speed searches and filters
CREATE INDEX IF NOT EXISTS idx_registrations_sport ON registrations("sportTitle");
CREATE INDEX IF NOT EXISTS idx_registrations_category ON registrations("category");
CREATE INDEX IF NOT EXISTS idx_registrations_rollno ON registrations("rollNo");
CREATE INDEX IF NOT EXISTS idx_participants_rollno ON participants("rollNo");
CREATE INDEX IF NOT EXISTS idx_participants_email ON participants("email");
CREATE INDEX IF NOT EXISTS idx_jersey_orders_orderid ON jersey_orders("orderId");
CREATE INDEX IF NOT EXISTS idx_jersey_orders_rollno ON jersey_orders("rollNo");
CREATE INDEX IF NOT EXISTS idx_jersey_orders_txnid ON jersey_orders("transactionId");
CREATE INDEX IF NOT EXISTS idx_jersey_orders_status ON jersey_orders("paymentStatus");
CREATE INDEX IF NOT EXISTS idx_jersey_orders_category ON jersey_orders(category);
CREATE INDEX IF NOT EXISTS idx_jersey_orders_dept ON jersey_orders(department);

-- Prevent duplicate registrations for the same sport by the same student (Roll Number)
-- Note: Excludes Athletics because festival guidelines allow multi-event registration across distinct solo and relay sub-events
DROP INDEX IF EXISTS idx_unique_sport_rollno;
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_sport_rollno 
  ON registrations (LOWER(TRIM("sportTitle")), LOWER(TRIM("rollNo"))) 
  WHERE "rollNo" IS NOT NULL AND TRIM("rollNo") != '' AND LOWER(TRIM("sportTitle")) NOT LIKE '%athletic%';

-- 4. Enable Row Level Security (RLS) and allow public read/write access
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE jersey_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if re-running
DROP POLICY IF EXISTS "Public full access to registrations" ON registrations;
DROP POLICY IF EXISTS "Public full access to participants" ON participants;
DROP POLICY IF EXISTS "Public full access to jersey_orders" ON jersey_orders;
DROP POLICY IF EXISTS "Public full access to site_settings" ON site_settings;

-- Create open policies so anon key can perform festival registrations and logins
CREATE POLICY "Public full access to registrations" 
  ON registrations FOR ALL 
  USING (true) 
  WITH CHECK (true);

CREATE POLICY "Public full access to participants" 
  ON participants FOR ALL 
  USING (true) 
  WITH CHECK (true);

CREATE POLICY "Public full access to jersey_orders" 
  ON jersey_orders FOR ALL 
  USING (true) 
  WITH CHECK (true);

CREATE POLICY "Public full access to site_settings" 
  ON site_settings FOR ALL 
  USING (true) 
  WITH CHECK (true);

-- 4.5. Supabase Storage: Create public bucket for payment screenshot persistence
INSERT INTO storage.buckets (id, name, public)
VALUES ('jersey-screenshots', 'jersey-screenshots', true)
ON CONFLICT (id) DO NOTHING;

-- Grant public read & write access to storage bucket
DROP POLICY IF EXISTS "Public Access to Jersey Screenshots" ON storage.objects;
DROP POLICY IF EXISTS "Public Upload Jersey Screenshots" ON storage.objects;

CREATE POLICY "Public Access to Jersey Screenshots"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'jersey-screenshots');

CREATE POLICY "Public Upload Jersey Screenshots"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'jersey-screenshots');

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
  true,
  'Pooja Kumari',
  '24105128009',
  'Electrical Engineering (EE)',
  '1st Year',
  'pooja.ee24@gecvaishali.ac.in',
  '9431098765',
  'Indoor Badminton Arena',
  'Team (Registered by Team Leader)',
  'GEC Vaishali Girls Badminton',
  '[{"name":"Pooja Kumari","rollNo":"24105128009","role":"Team Captain & Leader","isLeader":true}]'::jsonb,
  '[]'::jsonb
)
ON CONFLICT ("regId") DO NOTHING;
