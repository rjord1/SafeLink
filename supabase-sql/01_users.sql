-- Users table
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('consumer', 'municipal')),
  neighborhood TEXT,
  department TEXT,
  jurisdiction TEXT,
  reports_count INTEGER DEFAULT 0,
  updates_count INTEGER DEFAULT 0,
  reports_reviewed INTEGER DEFAULT 0,
  ai_reports_generated INTEGER DEFAULT 0,
  member_since TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
