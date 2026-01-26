-- Row-Level Security (RLS) Policies
-- This enables public access for development/testing
-- In production, you should restrict these based on user authentication

-- ============================================
-- ENABLE RLS ON TABLES
-- ============================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE neighborhood_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE dispatch_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE bias_audits ENABLE ROW LEVEL SECURITY;

-- ============================================
-- LOCATIONS POLICIES
-- ============================================
-- Allow anyone to read locations (for map display)
CREATE POLICY "Allow public read access to locations"
  ON locations FOR SELECT
  USING (true);

-- Allow anyone to insert locations (for new reports)
CREATE POLICY "Allow public insert access to locations"
  ON locations FOR INSERT
  WITH CHECK (true);

-- Allow anyone to update locations (for report count updates)
CREATE POLICY "Allow public update access to locations"
  ON locations FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- ============================================
-- REPORTS POLICIES
-- ============================================
-- Allow anyone to read reports (for feed display)
CREATE POLICY "Allow public read access to reports"
  ON reports FOR SELECT
  USING (true);

-- Allow anyone to insert reports (for new submissions)
CREATE POLICY "Allow public insert access to reports"
  ON reports FOR INSERT
  WITH CHECK (true);

-- Allow anyone to update reports (for status changes)
CREATE POLICY "Allow public update access to reports"
  ON reports FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- ============================================
-- USERS POLICIES
-- ============================================
-- Allow anyone to read users (for profile display)
CREATE POLICY "Allow public read access to users"
  ON users FOR SELECT
  USING (true);

-- Allow anyone to insert users (for registration)
CREATE POLICY "Allow public insert access to users"
  ON users FOR INSERT
  WITH CHECK (true);

-- Allow users to update their own profile
CREATE POLICY "Allow public update access to users"
  ON users FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- ============================================
-- AI SUMMARIES POLICIES
-- ============================================
-- Allow anyone to read AI summaries
CREATE POLICY "Allow public read access to ai_summaries"
  ON ai_summaries FOR SELECT
  USING (true);

-- Allow anyone to insert AI summaries
CREATE POLICY "Allow public insert access to ai_summaries"
  ON ai_summaries FOR INSERT
  WITH CHECK (true);

-- Allow anyone to update AI summaries
CREATE POLICY "Allow public update access to ai_summaries"
  ON ai_summaries FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- ============================================
-- NEIGHBORHOOD ISSUES POLICIES
-- ============================================
-- Allow anyone to read neighborhood issues
CREATE POLICY "Allow public read access to neighborhood_issues"
  ON neighborhood_issues FOR SELECT
  USING (true);

-- Allow anyone to insert neighborhood issues
CREATE POLICY "Allow public insert access to neighborhood_issues"
  ON neighborhood_issues FOR INSERT
  WITH CHECK (true);

-- Allow anyone to update neighborhood issues
CREATE POLICY "Allow public update access to neighborhood_issues"
  ON neighborhood_issues FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- ============================================
-- DISPATCH LOGS POLICIES
-- ============================================
-- Allow anyone to read dispatch logs
CREATE POLICY "Allow public read access to dispatch_logs"
  ON dispatch_logs FOR SELECT
  USING (true);

-- Allow anyone to insert dispatch logs
CREATE POLICY "Allow public insert access to dispatch_logs"
  ON dispatch_logs FOR INSERT
  WITH CHECK (true);

-- Allow anyone to update dispatch logs
CREATE POLICY "Allow public update access to dispatch_logs"
  ON dispatch_logs FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- ============================================
-- BIAS AUDITS POLICIES
-- ============================================
-- Allow anyone to read bias audits
CREATE POLICY "Allow public read access to bias_audits"
  ON bias_audits FOR SELECT
  USING (true);

-- Allow anyone to insert bias audits
CREATE POLICY "Allow public insert access to bias_audits"
  ON bias_audits FOR INSERT
  WITH CHECK (true);

-- Allow anyone to update bias audits
CREATE POLICY "Allow public update access to bias_audits"
  ON bias_audits FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- ============================================
-- NOTES
-- ============================================
-- These policies allow full public access for development/testing.
-- For production, you should:
-- 1. Use Supabase Auth (supabase.auth.users())
-- 2. Restrict policies based on authenticated user_id
-- 3. Add policies that check user roles (consumer vs municipal)
-- 4. Consider using service_role key for server-side operations
--
-- Example production policy:
-- CREATE POLICY "Users can only update their own reports"
--   ON reports FOR UPDATE
--   USING (auth.uid()::text = user_id)
--   WITH CHECK (auth.uid()::text = user_id);
