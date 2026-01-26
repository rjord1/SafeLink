# Seed Data Setup Guide

## Overview

The `09_seed_data.sql` file populates your Supabase database with:
- ✅ Both default users (ready for login)
- ✅ 8 locations around Birmingham, AL (for map testing)
- ✅ 8 reports with various categories and severities
- ✅ 5 AI summaries (for testing AI features)
- ✅ 3 neighborhood issues (for pattern analysis)

## Prerequisites

**IMPORTANT**: Run this file **AFTER** creating all tables (01-08).

Make sure you've run:
1. ✅ 01_users.sql
2. ✅ 02_locations.sql
3. ✅ 03_categories.sql (optional)
4. ✅ 04_ai_summaries.sql
5. ✅ 05_reports.sql
6. ✅ 06_neighborhood_issues.sql
7. ✅ 07_dispatch_logs.sql (optional)
8. ✅ 08_bias_audits.sql (optional)

## How to Run

1. **Open Supabase Dashboard**
   - Go to: https://supabase.com/dashboard/project/weueiipjvbfusatqhdob
   - Click "SQL Editor" in left sidebar

2. **Create New Query**
   - Click "New Query" button

3. **Copy and Paste**
   - Open `supabase-sql/09_seed_data.sql`
   - Copy ALL contents (Ctrl+A, Ctrl+C)
   - Paste into SQL Editor (Ctrl+V)

4. **Run the Query**
   - Click "Run" button (or press Ctrl+Enter)
   - Wait for "Success" message

## What Gets Created

### Users (2)
- **consumer-1**: Sarah Johnson (Consumer user)
- **municipal-1**: Michael Chen (Municipal user)

### Locations (8)
All centered around Birmingham, AL:
- Oak Street Area (33.5207, -86.8025)
- Park Avenue Corner (33.5150, -86.8100)
- Community Center (33.5250, -86.7950)
- Main Street Plaza (33.5100, -86.8150)
- Riverside Park (33.5300, -86.7900)
- University District (33.5180, -86.8000)
- Five Points South (33.5120, -86.8050)
- Avondale District (33.5280, -86.7880)

### Reports (8)
Various categories and severities:
- Suspicious vehicle (medium)
- Street light out (low)
- Vandalism (medium)
- Noise complaints (medium)
- Broken playground (low)
- Aggressive panhandling (high)
- Speeding vehicles (high)
- Community cleanup (low)

### AI Summaries (5)
AI analysis for selected reports:
- Response type recommendations
- Escalation risk assessments
- Bias flag analysis
- Confidence scores

### Neighborhood Issues (3)
- Oak Street Safety Concerns
- University District Panhandling
- Traffic Safety - Five Points South

## Verification

After running, verify the data:

```sql
-- Check users
SELECT id, name, type FROM users;

-- Check locations
SELECT id, name, latitude, longitude FROM locations;

-- Check reports
SELECT id, title, category, severity FROM reports;

-- Check AI summaries
SELECT id, report_id, response_type, escalation_risk FROM ai_summaries;
```

## After Seeding

Once seed data is loaded:

1. **Login will work immediately**
   - Both users are in the database
   - No need to create users on first login

2. **Map will show locations**
   - 8 locations around Birmingham
   - Reports linked to locations
   - Can test heatmap visualization

3. **Feed will display reports**
   - 8 reports with various categories
   - Different severities and statuses
   - Can test filtering and display

4. **AI features will have data**
   - 5 AI summaries to analyze
   - Response type recommendations
   - Escalation risk assessments

## Troubleshooting

**"relation does not exist"**
- You're missing a table. Run the table creation SQL files first (01-08).

**"duplicate key value violates unique constraint"**
- Data already exists. This is fine - the `ON CONFLICT` clauses will update existing records.

**"foreign key constraint fails"**
- Tables aren't created in the right order. Make sure you ran 01-08 first.

## Re-running Seed Data

Safe to re-run! The file uses `ON CONFLICT DO UPDATE` so it will:
- Insert new records if they don't exist
- Update existing records if they do exist

This means you can safely run it multiple times without duplicates.
