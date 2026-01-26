# Environment Variables Troubleshooting

## Current Error
`Invalid supabaseUrl: Must be a valid HTTP or HTTPS URL`

This means Expo is not loading your `.env` file properly.

## Quick Fix Options

### Option 1: Hardcode Temporarily (For Testing)

Edit `src/config/supabase.js` and temporarily hardcode the values:

```javascript
const SUPABASE_URL = 'https://weueiipjvbfusatqhdob.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndldWVpaXBqdmJmdXNhdHFoZG9iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkzNzQyNzYsImV4cCI6MjA4NDk1MDI3Nn0.7WSZeU3ri1U9E9ohb0AeKC-SZctxv_e2CNwg3qNahyE';
```

This will let you test if everything else works. **Remove hardcoded values before committing!**

### Option 2: Fix .env Loading (Recommended)

1. **Stop Expo completely** (Ctrl+C)

2. **Clear all caches:**
   ```bash
   npx expo start --clear
   ```

3. **If that doesn't work, try:**
   ```bash
   # Clear Metro cache
   rm -rf .expo
   rm -rf node_modules/.cache
   npx expo start --clear
   ```

4. **Check the console logs** - you should see the debug output showing:
   - URL exists: true
   - URL preview: https://weueiipjvbfusatqhdob.supabase.co...

### Option 3: Use app.json (Alternative)

Expo also supports environment variables in `app.json`:

```json
{
  "expo": {
    "extra": {
      "supabaseUrl": "https://weueiipjvbfusatqhdob.supabase.co",
      "supabaseAnonKey": "your_key_here"
    }
  }
}
```

Then access via: `Constants.expoConfig.extra.supabaseUrl`

## Why This Happens

Expo SDK 49+ should auto-load `.env` files, but sometimes:
- Metro bundler cache needs clearing
- App needs full restart (not just reload)
- .env file format issues (extra spaces, quotes, etc.)

## Verify .env File Format

Your `.env` should look exactly like this (no quotes, no extra spaces):

```
EXPO_PUBLIC_SUPABASE_URL=https://weueiipjvbfusatqhdob.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndldWVpaXBqdmJmdXNhdHFoZG9iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkzNzQyNzYsImV4cCI6MjA4NDk1MDI3Nn0.7WSZeU3ri1U9E9ohb0AeKC-SZctxv_e2CNwg3qNahyE

EXPO_PUBLIC_OPENAI_API_KEY=your-openai-api-key-here
```

**Important:**
- No quotes around values
- No spaces around `=`
- No trailing spaces
- Each variable on its own line

## Next Steps

1. Try Option 1 (hardcode) to test if everything else works
2. Then try Option 2 (clear cache and restart)
3. Check console logs for the debug output
4. If still not working, we can use Option 3 (app.json)
