# Supabase SQL Files - Import Guide

## 📋 Run These Files in Order

Since you already created the `users` table, run the remaining files in this order:

### ✅ Step 1: DONE
- **01_users.sql** - ✅ Already created

### 📝 Step 2: Run These Next (in order)

1. **02_locations.sql** - Run this first (needed by reports)
2. **03_categories.sql** - Optional but recommended
3. **04_ai_summaries.sql** - Run before reports
4. **05_reports.sql** - Main table (needs users and locations)
5. **06_neighborhood_issues.sql** - Independent, can run anytime
6. **07_dispatch_logs.sql** - Needs reports table (run after #5)
7. **08_bias_audits.sql** - Needs reports table (run after #5)
8. **09_seed_data.sql** - ⭐ **IMPORTANT**: Populates database with users and dummy data for testing
9. **11_rls_policies.sql** - ⚠️ **REQUIRED**: Enables Row-Level Security policies (fixes "violates row-level security policy" errors)

## 🚀 How to Run Each File

1. **Open Supabase Dashboard**: https://supabase.com/dashboard/project/weueiipjvbfusatqhdob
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

**Run this LAST** after all tables are created. This file:
- ✅ Inserts both default users (consumer-1 and municipal-1)
- ✅ Creates 8 locations around Birmingham, AL
- ✅ Creates 8 reports with various categories and severities
- ✅ Creates 5 AI summaries for testing AI features
- ✅ Creates 3 neighborhood issues for pattern analysis

**After running seed data:**
- Both users will be available for login
- Map will show locations with reports
- Feed will display dummy reports
- AI features will have data to analyze

## ⚠️ Important Notes

- **Foreign Keys**: Some tables reference others, so order matters
- **IF NOT EXISTS**: All tables use `CREATE TABLE IF NOT EXISTS`, so safe to re-run
- **Indexes**: Included in the same files for convenience

## 🐛 Troubleshooting

**"relation does not exist"**: You're missing a table it references. Run that table's SQL file first.

**"relation already exists"**: Table already exists, which is fine. Move to next file.

**"syntax error"**: Make sure you copied the entire file, including all lines.
