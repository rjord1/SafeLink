# Mapbox Quick Start - SafeLink

## 🚀 Quick Steps

### 1. Get Mapbox Token (2 minutes)
- Go to https://account.mapbox.com/auth/signup/
- Sign up (free, no credit card)
- Copy your access token from https://account.mapbox.com/access-tokens/
- Token looks like: `pk.eyJ1IjoieW91cnVzZXJuYW1lIiwiYSI6ImNs...`

### 2. Add Token to App (1 minute)
- Open `app.json`
- Find: `"mapboxApiKey": "YOUR_MAPBOX_ACCESS_TOKEN_HERE"`
- Replace with your actual token

### 3. Build the App (5-10 minutes)
```bash
# Generate native code
npx expo prebuild --clean

# Build and run (choose one)
npx expo run:ios      # For iOS
npx expo run:android  # For Android
```

### 4. Test
- Open the app
- Navigate to Heatmap screen
- You should see Mapbox maps! 🎉

---

## ⚠️ Important Notes

- **Cannot use Expo Go** - Mapbox requires custom native code
- **Must use development build** - Run `expo prebuild` first
- **After prebuild** - You'll have `ios/` and `android/` folders
- **Future builds** - Use `npx expo run:ios` or `npx expo run:android`

---

## 🔄 Alternative: Test with Default Maps First

If you want to test the app without Mapbox setup:

1. Open `src/screens/HeatmapScreen.js`
2. Remove or comment out: `provider="mapbox"`
3. Use Expo Go normally - will use Google Maps (Android) or Apple Maps (iOS)

Then add Mapbox later when ready!

---

## 📚 Full Documentation

See `MAPBOX_SETUP_GUIDE.md` for detailed instructions and troubleshooting.
