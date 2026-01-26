# Setup Checklist - Next Steps

## ✅ Step 1: Environment Variables (DONE)
Your `.env` file is configured with:
- ✅ Supabase URL
- ✅ Supabase Anon Key
- ✅ OpenAI API Key

## 📋 Step 2: Install Dependencies

Run this to install Supabase and AsyncStorage:

```bash
npm install
```

This will install:
- `@supabase/supabase-js`
- `@react-native-async-storage/async-storage`

## 🗄️ Step 3: Create Supabase Database Tables

1. **Go to your Supabase Dashboard**: https://supabase.com/dashboard/project/weueiipjvbfusatqhdob

2. **Open SQL Editor**: Click "SQL Editor" in the left sidebar

3. **Run the Schema**: Copy and paste the SQL from `SUPABASE_SETUP.md` (starting at line 25) into the SQL Editor and click "Run"

   OR use the quick SQL below:

```sql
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

-- Reports table (enhanced for CivicShield AI)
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
  ai_summary_id TEXT REFERENCES ai_summaries(id),
  response_type TEXT CHECK(response_type IN ('police', 'crisis_team', 'mediator', 'outreach', 'city_services', 'community_response')),
  escalation_risk TEXT CHECK(escalation_risk IN ('low', 'medium', 'high')),
  dispatch_recommendation JSONB,
  bias_audit_flags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Locations table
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

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
  key TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  color TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI Summaries table (enhanced)
CREATE TABLE IF NOT EXISTS ai_summaries (
  id TEXT PRIMARY KEY,
  report_id TEXT REFERENCES reports(id),
  summary_text TEXT NOT NULL,
  keywords JSONB,
  sentiment TEXT CHECK(sentiment IN ('positive', 'neutral', 'negative')),
  confidence_score REAL,
  categorized_issues JSONB,
  response_type TEXT CHECK(response_type IN ('police', 'crisis_team', 'mediator', 'outreach', 'city_services', 'community_response')),
  response_reasoning TEXT,
  escalation_risk TEXT CHECK(escalation_risk IN ('low', 'medium', 'high')),
  escalation_factors JSONB,
  bias_flags TEXT[],
  explanation TEXT,
  confidence_breakdown JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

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

-- Dispatch logs table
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

-- Bias audits table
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

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_reports_user_id ON reports(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_location_id ON reports(location_id);
CREATE INDEX IF NOT EXISTS idx_reports_category ON reports(category);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_response_type ON reports(response_type);
CREATE INDEX IF NOT EXISTS idx_reports_escalation_risk ON reports(escalation_risk);
CREATE INDEX IF NOT EXISTS idx_locations_coordinates ON locations(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_neighborhood_issues_neighborhood ON neighborhood_issues(neighborhood);
CREATE INDEX IF NOT EXISTS idx_ai_summaries_report_id ON ai_summaries(report_id);

-- Enable Row Level Security (optional for now)
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE ai_summaries ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE neighborhood_issues ENABLE ROW LEVEL SECURITY;
```

4. **Verify Tables Created**: Go to "Table Editor" in Supabase dashboard and verify all tables exist

## 🔄 Step 4: Restart Expo to Load Environment Variables

Expo needs to be restarted to pick up new environment variables:

1. **Stop your current Expo server** (Ctrl+C if running)

2. **Clear cache and restart**:
   ```bash
   npx expo start --clear
   ```

   OR if that doesn't work:
   ```bash
   npm start -- --reset-cache
   ```

## 🧪 Step 5: Test the Connection

1. **Start the app** on your device/emulator

2. **Check console logs** for:
   - ✅ "Supabase client initialized" (or no warnings)
   - ✅ No "Supabase credentials not configured" warnings
   - ✅ No "OpenAI API key not configured" warnings

3. **Test creating a report**:
   - Go to "Report Incident" screen
   - Fill out a test report
   - Submit it
   - Check Supabase dashboard → Table Editor → `reports` table to see if it appears

4. **Test AI Summary** (optional):
   - After creating a report, the AI should automatically generate a summary
   - Check `ai_summaries` table in Supabase
   - Verify response_type and escalation_risk fields are populated

## 🐛 Troubleshooting

### Environment variables not loading?
- Make sure you restarted Expo with `--clear` flag
- Check that variables start with `EXPO_PUBLIC_`
- Try hardcoding values in `src/config/supabase.js` temporarily to test

### Database connection errors?
- Verify your Supabase project is active
- Check the URL and anon key are correct
- Make sure tables were created successfully

### GPT API errors?
- Verify your OpenAI API key is valid
- Check you have credits in your OpenAI account
- Review error message in console for details

## ✅ Success Indicators

You'll know everything is working when:
- ✅ App starts without credential warnings
- ✅ Reports save to Supabase (visible in dashboard)
- ✅ AI summaries are generated (check `ai_summaries` table)
- ✅ Response types and escalation risks are populated
- ✅ No errors in console

## Next Steps After Setup

1. Test the full flow: Create report → AI analysis → View in dashboard
2. Check AI categorization quality
3. Review response type recommendations
4. Monitor for any bias flags
5. Start building out UI to display AI insights
