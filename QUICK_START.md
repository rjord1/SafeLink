# Quick Start - Connect Everything

## ✅ You've Completed:
- Environment variables configured in `.env`

## 📋 Next Steps (In Order):

### 1. Install Dependencies
```bash
npm install
```

This installs:
- `@supabase/supabase-js` 
- `@react-native-async-storage/async-storage`

### 2. Create Supabase Database Tables

**Go to Supabase Dashboard:**
1. Visit: https://supabase.com/dashboard/project/weueiipjvbfusatqhdob
2. Click **"SQL Editor"** in left sidebar
3. Click **"New Query"**
4. Copy the entire SQL schema from `SUPABASE_SETUP.md` (lines 25-169)
5. Paste into SQL Editor
6. Click **"Run"** (or press Ctrl+Enter)
7. Verify success message

**Quick Check:** Go to "Table Editor" - you should see 8 tables:
- users
- reports  
- locations
- categories
- ai_summaries
- neighborhood_issues
- dispatch_logs
- bias_audits

### 3. Restart Expo with Cache Clear

**Important:** Expo needs to restart to load environment variables from `.env`

```bash
npx expo start --clear
```

This will:
- Clear Metro bundler cache
- Load your `.env` variables
- Start the development server

### 4. Test the Connection

1. **Open the app** on your device/emulator
2. **Check console** for warnings:
   - ✅ Should NOT see "Supabase credentials not configured"
   - ✅ Should NOT see "OpenAI API key not configured"

3. **Test creating a report:**
   - Navigate to "Report Incident" screen
   - Fill out a test report
   - Submit it
   - **Check Supabase Dashboard** → Table Editor → `reports` table
   - You should see your report appear!

4. **Test AI Summary** (happens automatically):
   - After submitting a report, wait a few seconds
   - Check `ai_summaries` table in Supabase
   - Should see AI-generated summary with:
     - `response_type` (police, crisis_team, mediator, etc.)
     - `escalation_risk` (low, medium, high)
     - `response_reasoning` (explanation)

## 🎯 Success Indicators

You'll know it's working when:
- ✅ No credential warnings in console
- ✅ Reports appear in Supabase `reports` table
- ✅ AI summaries appear in `ai_summaries` table
- ✅ Response types and escalation risks are populated
- ✅ No errors when creating reports

## 🐛 Common Issues

### "Supabase credentials not configured"
- Make sure you restarted Expo with `--clear`
- Check `.env` file has correct variable names (EXPO_PUBLIC_ prefix)
- Try hardcoding values in `src/config/supabase.js` temporarily to test

### "Table doesn't exist" errors
- Make sure you ran the SQL schema in Supabase
- Check Table Editor to verify tables exist
- Re-run the SQL if needed

### GPT API errors
- Verify OpenAI API key is valid
- Check you have credits in OpenAI account
- Review error message for details

## 📝 What Happens When You Create a Report

1. **Report saved** → `reports` table in Supabase
2. **Location created/updated** → `locations` table
3. **AI analysis triggered** → GPT analyzes the report
4. **AI summary created** → `ai_summaries` table with:
   - Response type recommendation
   - Escalation risk assessment
   - Bias flags (if any)
   - Reasoning explanation
5. **Report updated** → Response type and escalation risk added to report
6. **Neighborhood issue tracked** → `neighborhood_issues` table

## 🚀 Ready to Go!

Once you see reports and AI summaries in Supabase, you're all set! The system is:
- ✅ Storing data in Supabase
- ✅ Using GPT for intelligent analysis
- ✅ Recommending appropriate response types
- ✅ Assessing escalation risks
- ✅ Tracking bias concerns

Next: Start building UI to display these AI insights!
