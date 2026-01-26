# Supabase SQL Files - Import Guide

## 📋 Run These Files in Order

Run the SQL files in numerical order. Some tables reference others, so order matters:

### Core Tables (Run First)

1. **01_users.sql** - Users table (consumers and municipal workers)
2. **02_locations.sql** - Locations table (needed by reports)
3. **03_categories.sql** - Categories table (optional but recommended)
4. **04_ai_summaries.sql** - AI summaries table (needed by reports)
5. **05_reports.sql** - Main reports table (needs users, locations, ai_summaries)
6. **06_neighborhood_issues.sql** - Neighborhood issues tracking
7. **07_dispatch_logs.sql** - Dispatch logs (needs reports table)
8. **08_bias_audits.sql** - Bias audits (needs reports table)

### Data & Configuration (Run After Tables)

9. **09_seed_data.sql** - ⭐ **IMPORTANT**: Populates database with test users and dummy data
10. **11_rls_policies.sql** - ⚠️ **REQUIRED**: Enables Row-Level Security policies (fixes permission errors)
11. **12_disable_rls.sql** - Alternative: Disables RLS entirely (for development only)
12. **13_update_locations_to_map_boundaries.sql** - Updates locations to match map boundaries
13. **14_add_council_districts.sql** - ⭐ **NEW**: Adds council_district field to locations, neighborhood_issues, and users tables
14. **15_update_locations_to_districts.sql** - Updates locations with approximate council district assignments (use `npm run assign-districts` for accurate assignments)

## 🚀 How to Run Each File

1. **Open Supabase Dashboard**: Go to your project dashboard
2. **Click "SQL Editor"** in left sidebar
3. **Click "New Query"**
4. **Open the SQL file** from this folder
5. **Copy ALL the contents** (Ctrl+A, Ctrl+C)
6. **Paste into SQL Editor** (Ctrl+V)
7. **Click "Run"** button (or press Ctrl+Enter)
8. **Check for success message** - Should say "Success" or similar

## ✅ Verification

After each file:
- Check for error messages
- Go to "Table Editor" to verify the table exists
- Click on the table to see all columns

## 🎯 Final Check

After running all files, you should have 8 tables:
- ✅ users
- ✅ locations
- ✅ categories
- ✅ ai_summaries
- ✅ reports
- ✅ neighborhood_issues
- ✅ dispatch_logs
- ✅ bias_audits

## 🌱 Seed Data (09_seed_data.sql)

**Run this after all tables are created.** This file:
- ✅ Inserts default users (consumer-1 and municipal-1)
- ✅ Creates 8 locations in West Side Birmingham communities
- ✅ Creates 8 reports with various categories and severities
- ✅ Creates AI summaries for testing AI features
- ✅ Creates neighborhood issues for pattern analysis

**After running seed data:**
- Users will be available for login
- Map will show locations with reports
- Feed will display test reports
- AI features will have data to analyze

## ⚠️ Important Notes

- **Foreign Keys**: Some tables reference others, so order matters
- **IF NOT EXISTS**: All tables use `CREATE TABLE IF NOT EXISTS`, so safe to re-run
- **Indexes**: Included in the same files for convenience

## 🐛 Troubleshooting

**"relation does not exist"**: You're missing a table it references. Run that table's SQL file first.

**"relation already exists"**: Table already exists, which is fine. Move to next file.

**"syntax error"**: Make sure you copied the entire file, including all lines.
