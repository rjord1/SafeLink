# Quick Start Guide

## Prerequisites

1. **Supabase Account**: Sign up at https://supabase.com
2. **OpenAI API Key**: Get from https://platform.openai.com/api-keys
3. **Node.js & npm**: Installed on your system

## Step 1: Environment Variables

Create a `.env` file in the project root:

```env
EXPO_PUBLIC_SUPABASE_URL=your-supabase-project-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
EXPO_PUBLIC_OPENAI_API_KEY=your-openai-api-key
```

**Important:** Never commit `.env` to version control. It's already in `.gitignore`.

## Step 2: Install Dependencies

```bash
npm install
```

## Step 3: Set Up Supabase Database

1. **Go to Supabase Dashboard**: https://supabase.com/dashboard
2. **Create a new project** (or use existing)
3. **Get your credentials**: Settings → API → Copy URL and anon key
4. **Run SQL files**: See `supabase-sql/README.md` for detailed instructions

   **Quick version:**
   - Open SQL Editor in Supabase
   - Run files from `supabase-sql/` folder in numerical order (01_users.sql, 02_locations.sql, etc.)
   - Run `09_seed_data.sql` to populate with test data
   - Run `11_rls_policies.sql` to enable Row-Level Security

## Step 4: Start Development Server

```bash
npx expo start --clear
```

The `--clear` flag ensures environment variables are loaded properly.

## Step 5: Test the App

1. **Open app** on device/emulator
2. **Check console logs** - should see:
   - ✅ "Supabase client initialized"
   - ✅ "OpenAI API key configured"
3. **Test login** - Use `consumer-1` or `municipal-1` (from seed data)
4. **Create a report** - Should save to Supabase
5. **Check Supabase dashboard** - Verify data appears in tables

## Success Indicators

- ✅ No credential warnings in console
- ✅ Reports save to Supabase
- ✅ AI summaries generate automatically
- ✅ Map displays with community boundaries
- ✅ Municipal dashboard shows data

## Troubleshooting

**Environment variables not loading?**
- Restart Expo with `--clear` flag
- Verify `.env` file exists in project root
- Check variable names start with `EXPO_PUBLIC_`

**Database connection errors?**
- Verify Supabase project is active
- Check URL and anon key are correct
- Ensure tables were created (check Table Editor)

**AI features not working?**
- Verify OpenAI API key is valid
- Check you have credits in OpenAI account
- Review console logs for specific errors

For detailed setup instructions, see `SUPABASE_SETUP.md`.
