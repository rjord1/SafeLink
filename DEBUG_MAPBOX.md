# Mapbox Black Screen Debugging Steps

## Current Status
- ✅ Build successful
- ✅ MapView component renders (scale bar, compass visible)
- ✅ Token is being set
- ❌ Style tiles not loading (black screen)

## Try These Before Cloud Build

### 1. Check Android Logcat for Native Errors

**Windows PowerShell (use one of these):**

**Option A: If ADB is in your PATH**
```powershell
adb logcat | Select-String -Pattern "mapbox" -CaseSensitive:$false
```

**Option B: Use full path to ADB (most reliable)**
```powershell
$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe logcat | Select-String -Pattern "mapbox" -CaseSensitive:$false
```

**Option C: Just show all errors (easier)**
```powershell
$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe logcat *:E
```

**Option D: Save to file and search**
```powershell
$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe logcat > logcat.txt
# Then open logcat.txt and search for "mapbox"
```

### 2. Verify Token Permissions
1. Go to https://account.mapbox.com/access-tokens/
2. Check your token has these scopes:
   - ✅ **Styles:Read** (required for loading styles)
   - ✅ **Fonts:Read** (required for text rendering)
   - ✅ **Datasets:Read** (if using datasets)

### 3. Test Different Style URLs
The code now uses `mapbox://styles/mapbox/light-v11`. Try these alternatives in `HeatmapScreen.js`:

**Option A: Use StyleURL constant**
```javascript
const DARK_STYLE_URL = StyleURL.Light;
```

**Option B: Use Satellite (most reliable)**
```javascript
const DARK_STYLE_URL = StyleURL.Satellite;
```

**Option C: Use HTTPS URL**
```javascript
const DARK_STYLE_URL = "https://api.mapbox.com/styles/v1/mapbox/light-v11";
```

### 4. Check Network Connectivity
The emulator might not have internet. Test:
- Open browser in emulator
- Try visiting https://api.mapbox.com

### 5. Verify Token in Android Strings
Check `android/app/src/main/res/values/strings.xml` has:
```xml
<string name="mapbox_access_token">YOUR_TOKEN</string>
```

### 6. Try Physical Device
Emulators sometimes have network issues. Try on a real Android device.

### 7. Clear Cache and Rebuild
```bash
# Clear Metro cache
npx expo start --clear

# Clean Android build
cd android
./gradlew clean
cd ..
npx expo run:android
```

## If Still Not Working - Cloud Build

If none of the above work, cloud build might help with:
- Better network connectivity
- Standardized build environment
- Better dependency resolution

```bash
# Install EAS CLI
npm install -g eas-cli

# Login
eas login

# Configure (first time)
eas build:configure

# Build
eas build --platform android
```

## What to Look For in Logs

After reloading, check for these logs:
- `✅ Mapbox token set in HeatmapScreen` - Token initialization
- `✅✅✅ Mapbox MAP loaded successfully` - Map view loaded
- `✅✅✅ Mapbox STYLE loaded successfully` - Style loaded (THIS IS KEY)
- `❌❌❌ Mapbox STYLE loading FAILED` - Style failed (check error message)

If you see "STYLE loaded successfully" but still black screen, it's a rendering issue.
If you see "STYLE loading FAILED", check the error message for clues.
