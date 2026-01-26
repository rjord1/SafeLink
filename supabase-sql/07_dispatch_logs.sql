-- Dispatch logs table (for tracking actual responses and effectiveness)
-- Note: Run this AFTER creating reports table
CREATE TABLE IF NOT EXISTS dispatch_logs (
  id TEXT PRIMARY KEY,
  report_id TEXT REFERENCES reports(id),
  recommended_response_type TEXT,
  actual_response_type TEXT,
  dispatched_at TIMESTAMPTZ,
  responded_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  outcome TEXT,
  effectiveness_score REAL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
