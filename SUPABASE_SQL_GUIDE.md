# Supabase SQL Import Guide

I've broken down the database schema into 8 separate SQL files that you can run one at a time in Supabase.

## 📁 SQL Files Created

All files are in the `supabase-sql/` folder:

1. **01_users.sql** - Users table ✅ (You already did this)
2. **02_locations.sql** - Locations table
3. **03_categories.sql** - Categories table
4. **04_ai_summaries.sql** - AI Summaries table
5. **05_reports.sql** - Reports table (main table)
6. **06_neighborhood_issues.sql** - Neighborhood Issues table
7. **07_dispatch_logs.sql** - Dispatch Logs table
8. **08_bias_audits.sql** - Bias Audits table

## 📋 How to Import Each File

### Method 1: Copy-Paste (Easiest)

1. **Open Supabase Dashboard**: https://supabase.com/dashboard/project/weueiipjvbfusatqhdob
2. **Click "SQL Editor"** in the left sidebar
3. **Click "New Query"**
4. **Open the SQL file** from `supabase-sql/` folder in your project
5. **Copy the entire contents** of the file
6. **Paste into SQL Editor**
7. **Click "Run"** (or press Ctrl+Enter)
8. **Verify success** - you should see "Success. No rows returned" or similar

### Method 2: Import File (If Supabase Supports It)

1. In SQL Editor, look for "Import" or "Upload" button
2. Select the `.sql` file
3. Run it

## 🔢 Run in This Order

**Important:** Run them in numerical order because some tables reference others:

1. ✅ **01_users.sql** - DONE (you already did this)
2. **02_locations.sql** - Run this next
3. **03_categories.sql** - Optional but recommended
4. **04_ai_summaries.sql** - Needed before reports
5. **05_reports.sql** - Main table (needs users, locations, ai_summaries)
6. **06_neighborhood_issues.sql** - Independent, can run anytime
7. **07_dispatch_logs.sql** - Needs reports table
8. **08_bias_audits.sql** - Needs reports table

## ✅ Verification

After running each file:

1. **Check for errors** - If you see an error, read it carefully
2. **Verify table exists** - Go to "Table Editor" and check the table appears
3. **Check columns** - Click on the table to see all columns are created

## 🐛 Common Issues

### "relation already exists"
- The table already exists, which is fine
- The `CREATE TABLE IF NOT EXISTS` should handle this
- You can skip to the next file

### "relation does not exist" (foreign key error)
- You're trying to create a table that references another table that doesn't exist yet
- Make sure you ran the files in order
- Check which table it's referencing and create that first

### "syntax error"
- Check for typos in the SQL
- Make sure you copied the entire file
- Try running just the CREATE TABLE part first, then the indexes separately

## 🎯 Quick Test

After running all files, verify in "Table Editor" that you have:
- ✅ users
- ✅ locations
- ✅ categories
- ✅ ai_summaries
- ✅ reports
- ✅ neighborhood_issues
- ✅ dispatch_logs
- ✅ bias_audits

## 📝 Next Steps After All Tables Are Created

1. Run `npm install` (if not done)
2. Restart Expo: `npx expo start --clear`
3. Test creating a report
4. Check Supabase to see data appear
