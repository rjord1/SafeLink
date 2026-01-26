# Network Connection Test Guide

## Current Issue

The app is showing **"Network request timeout"** errors even though WiFi is working. The Android emulator can't reach Supabase servers.

## What the Errors Mean

- **"Reports query timeout"** - The app tried to load reports from Supabase but couldn't connect
- **"Network request timeout"** - The fetch request to Supabase timed out
- **"Using in-memory fallback data"** - The app is using the 3 mock reports instead of the 8 database reports

## Quick Tests

### Test 1: Check Emulator Internet Access

1. **Open Chrome in Android Emulator**
   - Swipe up from bottom or find Chrome in app drawer
   - Visit: `https://www.google.com`
   - If this doesn't load → Emulator has network issues

2. **Test Supabase Directly**
   - In emulator Chrome, visit: `https://weueiipjvbfusatqhdob.supabase.co`
   - Should see a JSON response or error page (not timeout)
   - If timeout → Emulator can't reach Supabase

### Test 2: Check Supabase Project Status

1. Go to: https://supabase.com/dashboard/project/weueiipjvbfusatqhdob
2. Check project status (should be "Active")
3. Check if there are any service alerts
4. Try running a simple query in SQL Editor:
   ```sql
   SELECT COUNT(*) FROM reports;
   ```
   Should return `8` if seed data was loaded correctly

### Test 3: Restart Emulator Network

Sometimes the emulator's network stack needs a reset:

1. **Cold Boot the Emulator:**
   - Close the emulator completely
   - In Android Studio: Tools → Device Manager
   - Click the dropdown arrow next to your emulator
   - Select "Cold Boot Now"

2. **Or Restart Network:**
   - In emulator: Settings → Network & Internet
   - Turn WiFi off, then back on
   - Or toggle Airplane mode

## Solutions

### Solution 1: Use Physical Device (Recommended)

Physical devices usually have better network connectivity:

```bash
# Connect your Android device via USB
# Enable USB debugging
npx expo run:android --device
```

### Solution 2: Check Emulator Network Settings

1. **Android Studio → AVD Manager**
2. **Edit your emulator**
3. **Show Advanced Settings**
4. **Check "Network" settings:**
   - Try "NAT" (default)
   - Or try "Bridged" if available

### Solution 3: Test from Computer

Verify Supabase is reachable from your computer:

```powershell
# Test Supabase connection
curl https://weueiipjvbfusatqhdob.supabase.co/rest/v1/
```

If this works from your computer but not the emulator, it's an emulator network issue.

### Solution 4: Check Firewall

Windows Firewall might be blocking the emulator's network:

1. **Windows Security → Firewall & network protection**
2. **Allow an app through firewall**
3. **Check if Android Emulator is allowed**

## What Changed

I've made these updates:

1. ✅ **Removed custom fetch override** - Was potentially interfering with network requests
2. ✅ **Increased timeout to 30 seconds** - More time for slower connections
3. ✅ **Added timing logs** - Shows how long queries take
4. ✅ **Better error messages** - More specific about what failed

## Expected Behavior

**If connection works:**
- You'll see: `✅ Loaded 8 reports from database (took XXXXms)`
- Report IDs will be: `r-001, r-002, r-003, r-004, r-005, r-006, r-007, r-008`
- Feed will show all 8 reports from database

**If connection fails:**
- You'll see: `🔄 Using in-memory fallback data (NOT from database)`
- Report IDs will be: `r1, r2, r3` (only 3 reports)
- Feed will show only 3 fallback reports

## Next Steps

1. **Reload the app** (press `r` in terminal)
2. **Watch the logs** for:
   - `⏱️ Starting query (timeout: 30 seconds)...`
   - Either success with report IDs or timeout error
3. **If still timing out:**
   - Try physical device
   - Restart emulator with cold boot
   - Check emulator network settings

The app will work with fallback data, but you won't see the 8 seeded reports until the connection is established.
