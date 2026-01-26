# Database Connection Troubleshooting

## Current Issue

The app is showing **"Network request failed"** and **"Database query timeout"** errors. The Supabase client initializes, but queries are failing.

## Symptoms

- ✅ Supabase client initializes successfully
- ❌ All database queries timeout or fail with "Network request failed"
- ❌ Reports, users, and locations can't be loaded from database
- App falls back to in-memory data

## Possible Causes

### 1. Android Emulator Network Issues

The Android emulator might not be able to reach the internet or Supabase servers.

**Test:**
- Open Chrome browser in the emulator
- Try visiting: `https://weueiipjvbfusatqhdob.supabase.co`
- If it doesn't load, the emulator has network issues

**Fix:**
- Restart the Android emulator
- Check your computer's internet connection
- Try using a different network (WiFi vs Ethernet)

### 2. Supabase Project Status

Your Supabase project might be paused or have restrictions.

**Check:**
1. Go to https://supabase.com/dashboard
2. Open your project: `weueiipjvbfusatqhdob`
3. Check if the project status is "Active" (not "Paused")
4. Check if there are any service alerts

**Fix:**
- If paused, resume the project
- Check Supabase status page: https://status.supabase.com

### 3. Firewall or Network Restrictions

Your network or firewall might be blocking connections to Supabase.

**Test:**
- Try accessing Supabase from your computer's browser
- Check if your network blocks certain domains

**Fix:**
- Temporarily disable firewall to test
- Check with your network administrator
- Try a different network (mobile hotspot)

### 4. Supabase API Restrictions

Your Supabase project might have API restrictions enabled.

**Check:**
1. Go to Supabase Dashboard → Settings → API
2. Check "URL Restrictions" - should be empty or allow all
3. Check "JWT Secret" matches your anon key

**Fix:**
- Remove any URL restrictions temporarily
- Verify the anon key is correct

### 5. Android Emulator DNS Issues

The emulator might have DNS resolution problems.

**Fix:**
- Restart the emulator
- Try using Google DNS (8.8.8.8) in emulator settings
- Clear emulator data and restart

## Quick Tests

### Test 1: Verify Supabase is Reachable

In your computer's browser, visit:
```
https://weueiipjvbfusatqhdob.supabase.co/rest/v1/
```

You should see a JSON response (even if it's an error, it means the server is reachable).

### Test 2: Check Supabase Project

1. Go to: https://supabase.com/dashboard/project/weueiipjvbfusatqhdob
2. Click "SQL Editor"
3. Run: `SELECT COUNT(*) FROM users;`
4. If this works, Supabase is fine - the issue is with the app connection

### Test 3: Check Android Emulator Network

1. Open Chrome in the Android emulator
2. Visit: https://www.google.com
3. If this doesn't load, the emulator has network issues

## Solutions

### Solution 1: Use Physical Device

Instead of emulator, try on a physical Android device:
```bash
npx expo run:android --device
```

Physical devices often have better network connectivity.

### Solution 2: Check Network Configuration

Make sure your computer and emulator are on the same network and can reach the internet.

### Solution 3: Verify Supabase Credentials

Double-check your `.env` file:
```env
EXPO_PUBLIC_SUPABASE_URL=https://weueiipjvbfusatqhdob.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Make sure:
- No extra spaces
- No quotes around values
- URL starts with `https://`

### Solution 4: Test with curl

From your computer's terminal:
```bash
curl https://weueiipjvbfusatqhdob.supabase.co/rest/v1/users?select=count \
  -H "apikey: YOUR_ANON_KEY" \
  -H "Authorization: Bearer YOUR_ANON_KEY"
```

If this works, Supabase is reachable from your computer.

## Current Workaround

The app is configured to:
- ✅ Use fallback data if database fails
- ✅ Show in-memory reports/locations
- ✅ Allow login with stored user data

**The app will work offline**, but you won't see the seeded database data until the connection is fixed.

## Next Steps

1. **Check Supabase Dashboard** - Verify project is active
2. **Test emulator network** - Try browsing in emulator Chrome
3. **Try physical device** - Better network connectivity
4. **Check firewall** - Might be blocking Supabase domains
5. **Review terminal logs** - Look for specific error messages

## Debugging

The app now logs detailed error information:
- Error codes
- Error messages
- Network error detection
- Connection test on startup

Check the terminal logs for these details to identify the specific issue.
