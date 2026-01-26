# Fetch Official Birmingham Boundaries

## Quick Start

Run this command to download official boundaries from City of Birmingham GIS:

```bash
npm run fetch-boundaries
```

This will:
1. Query the City of Birmingham ArcGIS REST service
2. Fetch boundaries for: Ensley, Fairview, West End, Tuxedo, West Birmingham
3. Save to `src/data/birmingham_official_boundaries.geojson`
4. The app will automatically use these official boundaries

## What It Does

The script queries the official City of Birmingham GIS service:
- **Service**: `EssentialsPublic` MapServer
- **Layer 12**: Neighborhoods (or Layer 11 for Communities)
- **Format**: GeoJSON (EPSG:4326 - Mapbox compatible)

## Output

Saves to: `src/data/birmingham_official_boundaries.geojson`

The file contains a GeoJSON FeatureCollection with:
- Official polygon boundaries
- Neighborhood names
- All properties from the city's GIS system

## Using Official Boundaries

Once the file is created, the app automatically:
1. ✅ Loads official boundaries from the GeoJSON file
2. ✅ Uses them instead of placeholder rectangles
3. ✅ Falls back to placeholders if file not found

## Customization

### Change Layer

Edit `scripts/fetchBhamBoundaries.mjs`:
```javascript
const LAYER_ID = 12; // 12 = Neighborhoods, 11 = Communities
```

### Add More Neighborhoods

Edit the `TARGET_NAMES` array:
```javascript
const TARGET_NAMES = ["Ensley", "Fairview", "West End", "Tuxedo", "West Birmingham", "Your Neighborhood"];
```

### Change Output Location

Edit the `OUTPUT_FILE` constant:
```javascript
const OUTPUT_FILE = "src/data/birmingham_official_boundaries.geojson";
```

## Troubleshooting

### "No features found"

The neighborhood name might not match exactly. The script uses `LIKE '%Name%'` so partial matches work, but you may need to check the exact name in the city's GIS system.

### Network Errors

The script retries once on network errors. If it fails:
1. Check your internet connection
2. Verify the ArcGIS service is accessible
3. Try again later (service might be temporarily down)

### File Not Found After Running

Make sure you're running from the project root:
```bash
cd c:\Users\rjica\Downloads\SafeLink
npm run fetch-boundaries
```

## Verification

After running, check:
1. File exists: `src/data/birmingham_official_boundaries.geojson`
2. File contains features (open and check)
3. App logs show: "✅ Loaded official Birmingham boundaries"

## Why This Matters

✅ **Official boundaries** - From city's GIS system
✅ **Accurate polygons** - Real neighborhood shapes
✅ **No guessing** - No hand-drawn rectangles
✅ **Reliable** - Same data city uses
✅ **Offline-friendly** - Saved locally, no runtime fetching

## Next Steps

1. **Run the script**: `npm run fetch-boundaries`
2. **Verify output**: Check the GeoJSON file
3. **Reload app**: Official boundaries will be used automatically
4. **Update periodically**: Re-run script when boundaries change

The app is ready to use official boundaries once you run the script!
