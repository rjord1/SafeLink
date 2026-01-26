# West Side Birmingham Community Boundaries

## Current Implementation

✅ **Community boundaries displayed** on heatmap
✅ **Risk-based coloring** (red/orange/green)
✅ **Dynamic risk calculation** from reports
✅ **Focused on West Side Birmingham**

## Communities Defined

1. **Ensley** - Medium risk (placeholder boundaries)
2. **Fairview** - Low risk (placeholder boundaries)
3. **West End** - High risk (placeholder boundaries)
4. **Tuxedo** - Low risk (placeholder boundaries)
5. **West Birmingham** - Medium risk (placeholder boundaries)

## Important: Update Boundaries

⚠️ **Current boundaries are PLACEHOLDER rectangles** for demonstration.

### To Get Real Boundaries

1. **Birmingham GIS Department**
   - Contact: City of Birmingham GIS
   - Request: Neighborhood boundary polygons
   - Format: GeoJSON or Shapefile

2. **OpenStreetMap**
   - Use Overpass API to query neighborhoods
   - Export as GeoJSON

3. **Census Tracts**
   - Use Census Bureau data
   - Convert to neighborhood boundaries

### Update Process

1. Get official boundary coordinates
2. Update `src/data/communities.js`
3. Replace `coordinates` arrays with real polygon data
4. Test on map

## Risk Calculation

Risk levels update automatically based on:
- **Report count** in each community
- **Report severity** (high/medium/low)
- **Recent activity**

**High Risk** = 3+ high severity OR 10+ total reports
**Medium Risk** = 1+ high OR 3+ medium OR 5+ total
**Low Risk** = Fewer reports

## Map View

- **Center**: West Side Birmingham (-86.8800, 33.5100)
- **Zoom**: Level 12 (shows all communities)
- **Focus**: West side neighborhoods only

## Next Steps

1. ✅ **Get real boundaries** - Replace placeholder coordinates
2. ✅ **Add community labels** - Show names on map
3. ✅ **Add tap handlers** - Show details when tapped
4. ✅ **Store in database** - Persist boundaries
5. ✅ **Expand coverage** - Add more neighborhoods

## Files

- `src/data/communities.js` - Community definitions
- `src/screens/HeatmapScreen.js` - Map display
- `COMMUNITY_BOUNDARIES_GUIDE.md` - Full documentation

The map is ready - just needs real boundary coordinates!
