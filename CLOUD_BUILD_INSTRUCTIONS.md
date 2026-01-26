# EAS Cloud Build Instructions for SafeLink

## Step 1: Install EAS CLI

You're experiencing npm cache issues. Try one of these:

**Option A: Clear npm cache and install**
```powershell
npm cache clean --force
npm install -g eas-cli
```

**Option B: Use npx (no installation needed)**
```powershell
npx eas-cli login
npx eas-cli build:configure
npx eas-cli build --platform android
```

**Option C: Install via alternative method**
If npm continues to have issues, you can download EAS CLI directly or use a different package manager.

## Step 2: Login to EAS

```powershell
npx eas-cli login
```

This will open a browser for you to authenticate with your Expo account. If you don't have one, create it at https://expo.dev/signup

## Step 3: Configure Build (First Time Only)

```powershell
npx eas-cli build:configure
```

This creates/updates the `eas.json` file (already created for you).

## Step 4: Start Cloud Build

```powershell
npx eas-cli build --platform android
```

This will:
1. Upload your project to Expo's servers
2. Build the Android APK in the cloud
3. Provide a download link when complete

## Build Types

- **Development build** (for testing): `npx eas-cli build --platform android --profile development`
- **Preview build** (APK for testing): `npx eas-cli build --platform android --profile preview`
- **Production build** (APK for release): `npx eas-cli build --platform android --profile production`

## What to Expect

- Build time: 10-20 minutes typically
- You'll get a URL to track the build progress
- When complete, you'll get a download link for the APK
- Install the APK on your device/emulator to test

## Troubleshooting

**If npm cache issues persist:**
1. Try clearing npm cache: `npm cache clean --force`
2. Check your internet connection
3. Try using a different network/VPN
4. Use `npx` instead of global install

**If build fails:**
- Check the build logs in the Expo dashboard
- Common issues: missing dependencies, configuration errors
- Share the error message for help

## Why Cloud Build Might Help

- ✅ Better network connectivity for downloading Mapbox styles
- ✅ Standardized build environment
- ✅ No local Gradle/NDK issues
- ✅ Better dependency resolution
- ✅ May resolve the black map screen issue
