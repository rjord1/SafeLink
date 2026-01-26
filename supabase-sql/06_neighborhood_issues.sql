-- Neighborhood Issues table
CREATE TABLE IF NOT EXISTS neighborhood_issues (
  id TEXT PRIMARY KEY,
  neighborhood TEXT NOT NULL,
  category TEXT NOT NULL,
  issue_type TEXT NOT NULL,
  description TEXT,
  severity TEXT CHECK(severity IN ('low', 'medium', 'high')),
  report_count INTEGER DEFAULT 1,
  first_reported_at TIMESTAMPTZ NOT NULL,
  last_reported_at TIMESTAMPTZ NOT NULL,
  trend TEXT CHECK(trend IN ('increasing', 'stable', 'decreasing')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for neighborhood issues
CREATE INDEX IF NOT EXISTS idx_neighborhood_issues_neighborhood ON neighborhood_issues(neighborhood);
