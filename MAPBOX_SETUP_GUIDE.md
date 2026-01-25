# Mapbox Setup Guide for SafeLink

## Step-by-Step Instructions

### Step 1: Get Your Mapbox API Key

1. **Sign up for Mapbox:**
   - Go to https://account.mapbox.com/auth/signup/
   - Create a free account (no credit card required for free tier)

2. **Get your Access Token:**
   - After signing up, go to https://account.mapbox.com/access-tokens/
   - You'll see a "Default public token" - this is what you need
   - Copy this token (it starts with `pk.eyJ1...`)

3. **Optional: Create a custom map style:**
   - Go to https://studio.mapbox.com/
   - Create a new style or use a dark theme template
   - This will give you a custom style URL (we'll use this later)

---

### Step 2: Update Your App Configuration

I've already updated your `app.json` file with the Mapbox plugin configuration. You just need to:

1. Open `app.json`
2. Replace `YOUR_MAPBOX_ACCESS_TOKEN_HERE` with your actual Mapbox token from Step 1

**Important Note:** Using Mapbox with `react-native-maps` requires a **development build** (not Expo Go) because it needs custom native code. You have two options:

**Option A: Use Development Build (Recommended)**
- Create a development build that includes Mapbox native code
- This allows you to use Mapbox features

**Option B: Use Google Maps (Easier for now)**
- Keep using default provider (Google Maps on Android, Apple Maps on iOS)
- No additional setup needed
- Can switch to Mapbox later

---

### Step 3: Install Dependencies and Rebuild

Since Mapbox requires custom native code, you'll need to create a development build:

```bash
# 1. Make sure dependencies are installed
npm install

# 2. Generate native code (this creates ios/ and android/ folders)
npx expo prebuild --clean

# 3. For iOS, install pods
cd ios && pod install && cd ..

# 4. Build and run (choose your platform)
# For iOS:
npx expo run:ios

# For Android:
npx expo run:android
```

**Note:** After running `expo prebuild`, you'll have native iOS and Android projects. You can no longer use Expo Go - you'll need to use development builds or build the app directly.

---

### Step 4: Update Your Map Component

I've updated your `HeatmapScreen.js` to use Mapbox. The key changes:
- Added `provider="mapbox"` to MapView
- The custom dark style will work with Mapbox
- All your existing markers and circles will work

---

### Step 5: Test the Integration

**Important:** Since you're using Mapbox, you **cannot use Expo Go**. You must use a development build.

1. **Build and run the app:**
   ```bash
   # For iOS Simulator
   npx expo run:ios
   
   # For Android Emulator
   npx expo run:android
   
   # Or start dev server and build separately
   npx expo start --dev-client
   ```

2. **Navigate to the Heatmap screen** and verify:
   - Map loads correctly with Mapbox tiles
   - Dark theme is applied
   - Markers and circles display properly
   - Map shows Mapbox branding (required by Mapbox terms)

**Alternative: Test with Google Maps first**
If you want to test without building native code first, you can temporarily remove `provider="mapbox"` from HeatmapScreen.js to use the default Google Maps provider.

---

### Step 6: Optional - Use Custom Mapbox Style

If you created a custom style in Mapbox Studio:

1. Get your style URL from Mapbox Studio (looks like: `mapbox://styles/yourusername/styleid`)
2. Update `HeatmapScreen.js`:
   ```javascript
   <MapView
     provider="mapbox"
     styleURL="YOUR_CUSTOM_STYLE_URL_HERE"
     // ... rest of props
   />
   ```

---

## Troubleshooting

### Map not loading?
- ✅ Verify your API key is correct in `app.json` (should start with `pk.ey`)
- ✅ Check that you've run `npx expo prebuild --clean` after adding the plugin
- ✅ Make sure your Mapbox account is active
- ✅ Verify you're using a development build, not Expo Go

### "Provider mapbox not available" error?
- ✅ Make sure you've added the Mapbox plugin to `app.json`
- ✅ Run `npx expo prebuild --clean` to regenerate native code
- ✅ Rebuild the app with `npx expo run:ios` or `npx expo run:android`
- ✅ **Cannot use Expo Go** - Mapbox requires custom native code

### "Cannot find module" errors?
- ✅ Run `npm install` to ensure all dependencies are installed
- ✅ For iOS, run `cd ios && pod install && cd ..`

### Want to test without Mapbox first?
- ✅ Remove `provider="mapbox"` from HeatmapScreen.js temporarily
- ✅ This will use default Google Maps (Android) or Apple Maps (iOS)
- ✅ No additional setup needed for default provider

### Map shows but no custom style?
- ✅ The custom style array should still work
- ✅ Or use a Mapbox Studio style URL for better results

### iOS-specific issues?
- ✅ Make sure you've run `pod install` in the `ios` directory
- ✅ Rebuild the iOS app

---

## Next Steps (Future Enhancements)

Once Mapbox is working:

1. **Add user location:**
   - Use `expo-location` to get current location
   - Add `showsUserLocation={true}` to MapView

2. **Add offline maps:**
   - Use Mapbox offline maps SDK
   - Allow users to download areas for offline use

3. **Add municipal boundaries:**
   - Create GeoJSON files for jurisdiction boundaries
   - Add as overlays on the map

4. **Optimize costs:**
   - Cache map tiles
   - Use static map images where appropriate
   - Monitor usage in Mapbox dashboard

---

## Resources

- Mapbox Docs: https://docs.mapbox.com/
- React Native Maps: https://github.com/react-native-maps/react-native-maps
- Mapbox Studio: https://studio.mapbox.com/
- Expo Maps Plugin: https://docs.expo.dev/versions/latest/sdk/maps/

---

## Support

If you run into issues:
1. Check the Mapbox dashboard for API usage/errors
2. Check Expo logs for plugin errors
3. Verify your token has the correct scopes (should be automatic for default token)
