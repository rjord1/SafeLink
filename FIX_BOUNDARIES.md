# Fix Squared-Off Boundaries

## Problem
The map is showing **squared-off rectangular boundaries** instead of the actual polygon shapes from the official GeoJSON file.

## Root Cause
React Native/Expo cannot load `.geojson` files directly with `require()`. The app is falling back to placeholder rectangles.

## Solution

### Option 1: Copy GeoJSON to JSON (Recommended)

1. **Copy the file with a `.json` extension:**
   ```bash
   # In PowerShell:
   Copy-Item src\data\birmingham_official_boundaries.geojson src\data\birmingham_official_boundaries.json
   ```

2. **Reload the app** - The boundaries should now load as proper polygons!

### Option 2: Update the Fetch Script

Update `scripts/fetchBhamBoundaries.mjs` to save as `.json`:

```javascript
const OUTPUT_FILE = "src/data/birmingham_official_boundaries.json"; // Changed from .geojson
```

Then run:
```bash
npm run fetch-boundaries
```

## Verification

After copying/renaming the file, reload the app and check the logs:

**Success:**
```
✅ Loaded official boundaries: 5 communities
   Communities: Ensley, Fairview, West End, Tuxedo, ...
```

**Still using fallback:**
```
ℹ️  Using fallback boundaries (square rectangles)
```

## Why This Happens

- React Native's bundler recognizes `.json` files
- `.geojson` files are not recognized by the bundler
- GeoJSON is valid JSON, so renaming works perfectly
- The file content doesn't change, just the extension

## Files Updated

- `src/screens/HeatmapScreen.js` - Now tries to load `.json` file
- `src/data/communities.js` - Updated to handle loading gracefully

After copying the file, you should see **real polygon boundaries** instead of rectangles!
