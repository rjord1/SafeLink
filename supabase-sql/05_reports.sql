-- Reports table (enhanced for CivicShield AI vision)
-- Note: This references users and locations tables
-- ai_summary_id references ai_summaries but is nullable (created after report)
CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id),
  type TEXT NOT NULL CHECK(type IN ('concern', 'update')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  severity TEXT NOT NULL CHECK(severity IN ('low', 'medium', 'high')),
  location_id TEXT REFERENCES locations(id),
  location_name TEXT,
  latitude REAL,
  longitude REAL,
  is_anonymous BOOLEAN DEFAULT FALSE,
  photo_url TEXT,
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'reviewed', 'resolved', 'dismissed')),
  ai_summary_id TEXT,
  -- Enhanced fields for smart dispatch and ethical AI
  response_type TEXT CHECK(response_type IN ('police', 'crisis_team', 'mediator', 'outreach', 'city_services', 'community_response')),
  escalation_risk TEXT CHECK(escalation_risk IN ('low', 'medium', 'high')),
  dispatch_recommendation JSONB,
  bias_audit_flags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for reports
CREATE INDEX IF NOT EXISTS idx_reports_user_id ON reports(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_location_id ON reports(location_id);
CREATE INDEX IF NOT EXISTS idx_reports_category ON reports(category);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_response_type ON reports(response_type);
CREATE INDEX IF NOT EXISTS idx_reports_escalation_risk ON reports(escalation_risk);
