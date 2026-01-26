# Community Boundaries & Risk Visualization

## Overview

The heatmap now displays **community boundaries** for the **West Side of Birmingham, Alabama** with **risk-based coloring** based on reports in each area.

## How It Works

### 1. **Community Boundaries**

Five communities are defined for West Side Birmingham:
- **Ensley** - Medium risk
- **Fairview** - Low risk
- **West End** - High risk
- **Tuxedo** - Low risk
- **West Birmingham** - Medium risk

Each community has:
- **Polygon coordinates** defining its boundaries
- **Risk level** calculated dynamically from reports

### 2. **Risk Calculation**

Risk levels are calculated based on reports within each community:

**High Risk:**
- 3+ high severity reports, OR
- 10+ total reports

**Medium Risk:**
- 1+ high severity reports, OR
- 3+ medium severity reports, OR
- 5+ total reports

**Low Risk:**
- Fewer than 5 reports with no high severity

### 3. **Visual Display**

**Community Boundaries:**
- **Red areas** = High risk communities
- **Orange areas** = Medium risk communities
- **Green areas** = Low risk communities
- **Borders** = Colored lines matching risk level

**Report Markers:**
- Individual reports shown as colored dots
- Color = report severity (red/orange/green)
- Icon = report category

## Map Features

### Initial View
- **Centered on**: West Side Birmingham (-86.8800, 33.5100)
- **Zoom level**: 12 (shows all communities)
- **Focus area**: West side neighborhoods

### Controls
- **Zoom in/out**: Top right buttons
- **Center map**: Locate button (resets to west side view)
- **Legend**: Info button (bottom left) - shows risk levels and categories

## Customizing Communities

### Adding/Editing Communities

Edit `src/data/communities.js`:

```javascript
{
  id: "community-name",
  name: "Community Name",
  riskLevel: "low", // Initial level (calculated dynamically)
  coordinates: [
    [longitude1, latitude1], // Southwest
    [longitude2, latitude1], // Southeast
    [longitude2, latitude2], // Northeast
    [longitude1, latitude2], // Northwest
    [longitude1, latitude1], // Close polygon
  ],
}
```

### Getting Accurate Boundaries

For production, you'll want to:
1. **Use official city data** - Get polygon boundaries from Birmingham GIS
2. **Import GeoJSON** - Use real neighborhood boundaries
3. **Update coordinates** - Replace placeholder coordinates with actual boundaries

### Current Boundaries

The current boundaries are **placeholder rectangles** for demonstration. For production:

1. **Get official data** from:
   - Birmingham City GIS Department
   - OpenStreetMap boundaries
   - Census tract data

2. **Convert to GeoJSON** format

3. **Update** `westSideBirminghamCommunities` array

## Risk Level Updates

Risk levels update automatically when:
- New reports are added
- Reports are updated
- Reports are deleted

The calculation runs whenever the reports list changes.

## Database Integration

### Future Enhancement: Store Communities

You could create a `communities` table:

```sql
CREATE TABLE communities (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  boundaries JSONB, -- GeoJSON polygon
  risk_level TEXT,
  report_count INTEGER DEFAULT 0,
  last_calculated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

Then:
- Store official boundaries in database
- Calculate risk levels server-side
- Update periodically (hourly/daily)

## Map Settings

### Current Focus
- **Area**: West Side Birmingham, Alabama
- **Communities**: 5 neighborhoods
- **Boundaries**: Placeholder rectangles (update with real data)

### To Change Focus Area

1. **Update center coordinate** in `HeatmapScreen.js`:
   ```javascript
   centerCoordinate={[-86.8800, 33.5100]} // Your area
   ```

2. **Update communities** in `src/data/communities.js`

3. **Adjust zoom level** (12 = neighborhood view, 13+ = street view)

## Legend

The legend now shows:
- **Community Risk** - Colored areas (high/medium/low)
- **Report Severity** - Individual report colors
- **Categories** - Report type icons

## Next Steps

1. **Get real boundaries** - Replace placeholder coordinates
2. **Add more communities** - Expand beyond west side
3. **Add labels** - Show community names on map
4. **Add tap handlers** - Show community details when tapped
5. **Store in database** - Persist boundaries and risk levels

## Testing

To test:
1. Create reports in different areas
2. Watch communities change color based on risk
3. Check legend to understand colors
4. Use center button to reset view

The map now provides a **visual overview** of safety patterns across West Side Birmingham communities!
