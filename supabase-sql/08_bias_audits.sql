-- Bias audits table (for monitoring and mitigating bias)
-- Note: Run this AFTER creating reports table
CREATE TABLE IF NOT EXISTS bias_audits (
  id TEXT PRIMARY KEY,
  report_id TEXT REFERENCES reports(id),
  audit_type TEXT,
  flagged_concerns TEXT[],
  mitigation_applied TEXT,
  reviewed_by TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
