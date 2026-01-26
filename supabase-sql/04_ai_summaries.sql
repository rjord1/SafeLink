-- AI Summaries table
-- Note: report_id is not a foreign key to avoid circular dependency with reports table
CREATE TABLE IF NOT EXISTS ai_summaries (
  id TEXT PRIMARY KEY,
  report_id TEXT,
  summary_text TEXT NOT NULL,
  keywords JSONB,
  sentiment TEXT CHECK(sentiment IN ('positive', 'neutral', 'negative')),
  confidence_score REAL,
  categorized_issues JSONB,
  -- Enhanced fields for ethical AI
  response_type TEXT CHECK(response_type IN ('police', 'crisis_team', 'mediator', 'outreach', 'city_services', 'community_response')),
  response_reasoning TEXT,
  escalation_risk TEXT CHECK(escalation_risk IN ('low', 'medium', 'high')),
  escalation_factors JSONB,
  bias_flags TEXT[],
  explanation TEXT,
  confidence_breakdown JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for AI summaries
CREATE INDEX IF NOT EXISTS idx_ai_summaries_report_id ON ai_summaries(report_id);
