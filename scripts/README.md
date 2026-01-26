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

---

## fetchCouncilDistricts6to9.mjs

Downloads official Birmingham City Council district boundaries (Districts 6-9) from the City's ArcGIS REST service.

### Usage

```bash
npm run fetch-council-districts
```

### What It Does

1. Fetches layer metadata to discover the district field name
2. Queries City of Birmingham GIS service for Districts 6, 7, 8, 9
3. Downloads polygon boundaries as GeoJSON (WGS84)
4. Saves to `src/data/bham_council_districts_6_9.json`
5. App automatically displays districts as dashed blue outlines on the map

### Requirements

- Node.js 18+ (for global fetch)
- Internet connection
- Access to Birmingham ArcGIS service: `https://gisweb.birminghamal.gov/arcgis/rest/services/CRM/311Application/FeatureServer/11`

### Output

Creates: `src/data/bham_council_districts_6_9.json`

This file contains official council district boundaries that overlay on the heatmap. Districts are displayed as semi-transparent blue outlines with dashed borders to distinguish them from community boundaries.

### Notes

- The script automatically detects the district field name (DISTRICT, DIST, DISTRICTNO, etc.)
- Handles both numeric and string field types
- Includes retry logic for network errors
