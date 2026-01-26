# Post-Login Guide

## What Happens After Login?

After you click **"Continue as Consumer"** or **"Continue as Municipal"**, here's what should happen:

### 1. **Login Process**
- The app attempts to find or create your user in the Supabase database
- Your user session is stored locally (AsyncStorage)
- The app automatically navigates to the main app screens

### 2. **Navigation Flow**

#### **Consumer User** (Sarah Johnson)
After login, you'll see the **Tabs** screen with 4 tabs:

1. **Home Tab** (default)
   - Welcome screen with quick actions
   - Report incident button
   - Recent activity

2. **Feed Tab**
   - Community feed showing all reports
   - Filter by category, severity, location
   - View detailed reports

3. **Heatmap Tab**
   - Interactive Mapbox map centered on Birmingham, AL
   - Zoom controls (+/- buttons)
   - Center map button
   - (Heat points will be added later)

4. **Profile Tab**
   - Your profile information
   - Reports count, updates count
   - Settings and preferences

#### **Municipal User** (Michael Chen)
After login, you'll see the **Tabs** screen with 4 tabs:

1. **Dashboard Tab** (default)
   - Analytics and statistics
   - AI-generated reports summary
   - Reports reviewed count
   - Quick insights

2. **Feed Tab**
   - Same community feed as consumers
   - Additional filtering options for municipal users

3. **Heatmap Tab**
   - Same map view as consumers
   - May include additional municipal-specific overlays

4. **Profile Tab**
   - Municipal user profile
   - Department and jurisdiction info
   - Reports reviewed, AI reports generated

### 3. **Troubleshooting**

If login doesn't automatically navigate:

1. **Check Terminal Logs**
   - Look for `🔐 Attempting login as: consumer/municipal`
   - Look for `✅ Login successful!`
   - Look for `✅ isAuthenticated should now be: true`

2. **Common Issues**
   - **Supabase Connection Error**: The app will fall back to in-memory user (still works)
   - **Navigation Not Updating**: Try reloading the app (press `r` in Expo terminal)
   - **Stuck on Login Screen**: Check if `isAuthenticated` is actually `true` in logs

3. **Manual Navigation Test**
   - If automatic navigation fails, the app should still work
   - Try manually navigating (though this shouldn't be necessary)

### 4. **Expected Behavior**

✅ **Working Correctly:**
- Click login button → See loading/processing → Automatically navigate to Tabs screen
- Bottom navigation bar appears with 4 tabs
- Default tab opens (Home for Consumer, Dashboard for Municipal)
- User data is displayed correctly

❌ **Not Working:**
- Click login button → Nothing happens (stays on login screen)
- Click login button → Error message appears
- Navigate to tabs but user data is missing

### 5. **Next Steps After Login**

Once you're logged in and see the tabs:

1. **Explore the Feed**: See community reports
2. **Check the Heatmap**: View the map centered on Birmingham
3. **View Profile**: See your user information
4. **Test Report Creation**: Navigate to Report Incident screen (from Home or Feed)

### 6. **Logout**

To logout and return to login screen:
- Go to Profile tab
- Look for logout button (if implemented)
- Or clear app data to reset

---

**Note**: If you're seeing the login screen but can click the buttons, the UI is working. The issue might be:
- Navigation not updating after state change
- Supabase connection failing silently
- React state not updating properly

Check the terminal logs for detailed information about what's happening during login.
