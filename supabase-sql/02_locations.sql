-- Locations table (must be created before reports due to foreign key)
CREATE TABLE IF NOT EXISTS locations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  neighborhood TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  risk_level TEXT CHECK(risk_level IN ('low', 'medium', 'high')),
  report_count INTEGER DEFAULT 0,
  last_incident_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for location coordinates
CREATE INDEX IF NOT EXISTS idx_locations_coordinates ON locations(latitude, longitude);
