# Scripts Directory

## fetchBhamBoundaries.mjs

Downloads official neighborhood boundaries from City of Birmingham ArcGIS REST service.

### Usage

```bash
npm run fetch-boundaries
```

### What It Does

1. Queries City of Birmingham GIS service (Layer 12 - Neighborhoods)
2. Fetches boundaries for: Ensley, Fairview, West End, Tuxedo, West Birmingham
3. Saves as GeoJSON to `src/data/birmingham_official_boundaries.geojson`
4. App automatically uses these boundaries

### Requirements

- Node.js 18+ (for global fetch)
- Internet connection
- Access to Birmingham ArcGIS service

### Output

Creates: `src/data/birmingham_official_boundaries.geojson`

This file contains official polygon boundaries that the app will use automatically.
