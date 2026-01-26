# Supabase & OpenAI Setup Guide

## Prerequisites

1. **Supabase Account**: Sign up at https://supabase.com
2. **OpenAI API Key**: Get from https://platform.openai.com/api-keys

## Step 1: Set Up Supabase

### 1.1 Create a Project
1. Go to https://supabase.com and create a new project
2. Choose a name (e.g., "safelink")
3. Set a database password (save this!)
4. Select a region close to your users

### 1.2 Get Your Credentials
1. Go to **Settings** > **API**
2. Copy your **Project URL**
3. Copy your **anon/public** key

### 1.3 Create Database Tables

Run these SQL commands in the Supabase SQL Editor (Settings > SQL Editor):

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

-- Reports table (enhanced for CivicShield AI vision)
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
  -- Enhanced fields for smart dispatch and ethical AI
  response_type TEXT CHECK(response_type IN ('police', 'crisis_team', 'mediator', 'outreach', 'city_services', 'community_response')),
  escalation_risk TEXT CHECK(escalation_risk IN ('low', 'medium', 'high')),
  dispatch_recommendation JSONB, -- Stores AI reasoning and recommendation details
  bias_audit_flags TEXT[], -- Array of potential bias concerns flagged by AI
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

-- Categories table (optional, for reference)
CREATE TABLE IF NOT EXISTS categories (
  key TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  color TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI Summaries table (enhanced for ethical AI and explainability)
CREATE TABLE IF NOT EXISTS ai_summaries (
  id TEXT PRIMARY KEY,
  report_id TEXT REFERENCES reports(id),
  summary_text TEXT NOT NULL,
  keywords JSONB,
  sentiment TEXT CHECK(sentiment IN ('positive', 'neutral', 'negative')),
  confidence_score REAL,
  categorized_issues JSONB,
  -- Enhanced fields for ethical AI
  response_type TEXT CHECK(response_type IN ('police', 'crisis_team', 'mediator', 'outreach', 'city_services', 'community_response')),
  response_reasoning TEXT, -- Explanation of why this response type was recommended
  escalation_risk TEXT CHECK(escalation_risk IN ('low', 'medium', 'high')),
  escalation_factors JSONB, -- Array of factors contributing to escalation risk
  bias_flags TEXT[], -- Potential bias concerns identified
  explanation TEXT, -- Full explanation of AI categorization reasoning
  confidence_breakdown JSONB, -- Per-category confidence scores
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

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_reports_user_id ON reports(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_location_id ON reports(location_id);
CREATE INDEX IF NOT EXISTS idx_reports_category ON reports(category);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_locations_coordinates ON locations(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_neighborhood_issues_neighborhood ON neighborhood_issues(neighborhood);
CREATE INDEX IF NOT EXISTS idx_ai_summaries_report_id ON ai_summaries(report_id);
CREATE INDEX IF NOT EXISTS idx_reports_response_type ON reports(response_type);
CREATE INDEX IF NOT EXISTS idx_reports_escalation_risk ON reports(escalation_risk);

-- Dispatch logs table (for tracking actual responses and effectiveness)
CREATE TABLE IF NOT EXISTS dispatch_logs (
  id TEXT PRIMARY KEY,
  report_id TEXT REFERENCES reports(id),
  recommended_response_type TEXT,
  actual_response_type TEXT,
  dispatched_at TIMESTAMPTZ,
  responded_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  outcome TEXT,
  effectiveness_score REAL, -- 0-1 score of how effective the response was
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bias audits table (for monitoring and mitigating bias)
CREATE TABLE IF NOT EXISTS bias_audits (
  id TEXT PRIMARY KEY,
  report_id TEXT REFERENCES reports(id),
  audit_type TEXT, -- 'categorization', 'response_type', 'escalation_risk'
  flagged_concerns TEXT[],
  mitigation_applied TEXT,
  reviewed_by TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS) - Optional but recommended
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE neighborhood_issues ENABLE ROW LEVEL SECURITY;

-- Create policies (allow all for now, customize for production)
CREATE POLICY "Allow all operations on users" ON users FOR ALL USING (true);
CREATE POLICY "Allow all operations on reports" ON reports FOR ALL USING (true);
CREATE POLICY "Allow all operations on locations" ON locations FOR ALL USING (true);
CREATE POLICY "Allow all operations on ai_summaries" ON ai_summaries FOR ALL USING (true);
CREATE POLICY "Allow all operations on neighborhood_issues" ON neighborhood_issues FOR ALL USING (true);
```

### 1.4 Set Up Environment Variables

Create a `.env` file in your project root (or use Expo Constants):

```env
EXPO_PUBLIC_SUPABASE_URL=your_project_url_here
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
EXPO_PUBLIC_OPENAI_API_KEY=your_openai_key_here
```

**OR** update `src/config/supabase.js` and `src/config/openai.js` directly with your credentials.

## Step 2: Configure OpenAI

1. Go to https://platform.openai.com/api-keys
2. Create a new API key
3. Add it to your `.env` file or `src/config/openai.js`
4. Make sure you have credits in your OpenAI account

## Step 3: Install Dependencies

```bash
npm install
```

This will install:
- `@supabase/supabase-js` - Supabase client
- `@react-native-async-storage/async-storage` - For local storage

## Step 4: Update Configuration Files

Update these files with your credentials:

1. **`src/config/supabase.js`** - Add your Supabase URL and anon key
2. **`src/config/openai.js`** - Add your OpenAI API key

## Step 5: Test the Setup

1. Start your app: `npx expo start`
2. Try creating a report
3. Check Supabase dashboard to see if data is being saved
4. Check console logs for any errors

## Troubleshooting

### "Supabase credentials not configured"
- Make sure you've set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- Or update the values directly in `src/config/supabase.js`

### "OpenAI API key not configured"
- Make sure you've set `EXPO_PUBLIC_OPENAI_API_KEY`
- Or update the value directly in `src/config/openai.js`

### Database connection errors
- Check your Supabase project is active
- Verify your URL and anon key are correct
- Check Supabase dashboard for any service issues

### GPT API errors
- Verify your OpenAI API key is valid
- Check you have credits in your OpenAI account
- Review OpenAI API status page

## Security Notes

⚠️ **Important**: The `anon` key is safe to use in client-side code, but:
- Never commit API keys to version control
- Use environment variables for production
- Consider using Supabase RLS (Row Level Security) for production
- Set up proper authentication before going to production

## Next Steps

- Set up Supabase Authentication for user login
- Configure RLS policies for data security
- Set up real-time subscriptions for live updates
- Configure storage buckets for photo uploads
