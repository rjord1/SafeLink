-- Disable Row-Level Security (RLS)
-- Quick fix for development/testing
-- ⚠️ WARNING: This removes all security controls - use only for development!

-- ============================================
-- DISABLE RLS ON ALL TABLES
-- ============================================
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE locations DISABLE ROW LEVEL SECURITY;
ALTER TABLE reports DISABLE ROW LEVEL SECURITY;
ALTER TABLE ai_summaries DISABLE ROW LEVEL SECURITY;
ALTER TABLE neighborhood_issues DISABLE ROW LEVEL SECURITY;
ALTER TABLE dispatch_logs DISABLE ROW LEVEL SECURITY;
ALTER TABLE bias_audits DISABLE ROW LEVEL SECURITY;

-- ============================================
-- DROP EXISTING POLICIES (if any)
-- ============================================
-- This removes any existing policies to avoid conflicts
DROP POLICY IF EXISTS "Allow public read access to locations" ON locations;
DROP POLICY IF EXISTS "Allow public insert access to locations" ON locations;
DROP POLICY IF EXISTS "Allow public update access to locations" ON locations;

DROP POLICY IF EXISTS "Allow public read access to reports" ON reports;
DROP POLICY IF EXISTS "Allow public insert access to reports" ON reports;
DROP POLICY IF EXISTS "Allow public update access to reports" ON reports;

DROP POLICY IF EXISTS "Allow public read access to users" ON users;
DROP POLICY IF EXISTS "Allow public insert access to users" ON users;
DROP POLICY IF EXISTS "Allow public update access to users" ON users;

DROP POLICY IF EXISTS "Allow public read access to ai_summaries" ON ai_summaries;
DROP POLICY IF EXISTS "Allow public insert access to ai_summaries" ON ai_summaries;
DROP POLICY IF EXISTS "Allow public update access to ai_summaries" ON ai_summaries;

DROP POLICY IF EXISTS "Allow public read access to neighborhood_issues" ON neighborhood_issues;
DROP POLICY IF EXISTS "Allow public insert access to neighborhood_issues" ON neighborhood_issues;
DROP POLICY IF EXISTS "Allow public update access to neighborhood_issues" ON neighborhood_issues;

DROP POLICY IF EXISTS "Allow public read access to dispatch_logs" ON dispatch_logs;
DROP POLICY IF EXISTS "Allow public insert access to dispatch_logs" ON dispatch_logs;
DROP POLICY IF EXISTS "Allow public update access to dispatch_logs" ON dispatch_logs;

DROP POLICY IF EXISTS "Allow public read access to bias_audits" ON bias_audits;
DROP POLICY IF EXISTS "Allow public insert access to bias_audits" ON bias_audits;
DROP POLICY IF EXISTS "Allow public update access to bias_audits" ON bias_audits;

-- ============================================
-- VERIFICATION
-- ============================================
-- Check RLS status (should all be 'f' for false/disabled)
SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('users', 'locations', 'reports', 'ai_summaries', 'neighborhood_issues', 'dispatch_logs', 'bias_audits')
ORDER BY tablename;

-- ============================================
-- NOTES
-- ============================================
-- ✅ PROS:
--   - Quick fix, no policy management needed
--   - All operations work immediately
--   - Good for development/testing
--
-- ❌ CONS:
--   - No security controls at all
--   - Anyone with your anon key can modify data
--   - Not recommended for production
--   - Can't easily add security later without breaking changes
--
-- 💡 RECOMMENDATION:
--   For development: This is fine
--   For production: Use 11_rls_policies.sql instead (enables RLS with proper policies)
