# Seed Data Updated for West Side Birmingham

## ✅ What Changed

The seed data has been updated to match the **West Side Birmingham community boundaries** shown on your map:

- **Ensley**
- **Fairview**
- **West End**
- **Tuxedo**
- **West Birmingham**

## 📍 Updated Locations

All 8 locations now fall within the official West Side boundaries:

| Location ID | Name | Neighborhood | Coordinates |
|------------|------|--------------|-------------|
| loc-1 | Ensley Community Center | Ensley | 33.5200, -86.9100 |
| loc-2 | Ensley Park | Ensley | 33.5150, -86.9150 |
| loc-3 | Fairview Elementary Area | Fairview | 33.5200, -86.8900 |
| loc-4 | Fairview Community Park | Fairview | 33.5150, -86.8850 |
| loc-5 | West End Plaza | West End | 33.5100, -86.8700 |
| loc-6 | West End Community Center | West End | 33.5050, -86.8750 |
| loc-7 | Tuxedo Park | Tuxedo | 33.5100, -86.8500 |
| loc-8 | West Birmingham District | West Birmingham | 33.5000, -86.8300 |

## 📝 Updated Reports

All 8 reports now reference locations within West Side communities:

- **r-001**: Suspicious vehicle in Ensley
- **r-002**: Street light out in Ensley
- **r-003**: Vandalism in Fairview
- **r-004**: Noise complaints in Fairview
- **r-005**: Playground equipment in West End
- **r-006**: Panhandling in West End
- **r-007**: Speeding in Tuxedo
- **r-008**: Community cleanup in West Birmingham

## 🏘️ Updated Neighborhood Issues

Neighborhood issues now reference the correct communities:

- **issue-001**: Suspicious activity in Ensley
- **issue-002**: Panhandling in West End
- **issue-003**: Speeding in Tuxedo

## 👤 Updated User

- **consumer-1** (Sarah Johnson) now lives in **Ensley** instead of "Oak Street Neighborhood"

## 🗄️ How to Apply

### Option 1: Delete and Recreate (Recommended)

1. **Delete existing data** in Supabase:
   ```sql
   DELETE FROM neighborhood_issues;
   DELETE FROM ai_summaries;
   DELETE FROM reports;
   DELETE FROM locations;
   DELETE FROM users;
   ```

2. **Run the updated seed file**:
   - Open Supabase SQL Editor
   - Copy/paste `supabase-sql/09_seed_data.sql`
   - Run it

### Option 2: Update Existing Data

Run `supabase-sql/13_update_locations_to_map_boundaries.sql` to update existing locations, then manually update reports if needed.

## ✅ Verification

After running the seed data, verify:

```sql
-- Check locations by neighborhood
SELECT neighborhood, COUNT(*) as count, 
       AVG(latitude) as avg_lat, 
       AVG(longitude) as avg_lng
FROM locations
GROUP BY neighborhood
ORDER BY neighborhood;

-- Should show:
-- Ensley: 2 locations
-- Fairview: 2 locations
-- West End: 2 locations
-- Tuxedo: 1 location
-- West Birmingham: 1 location
```

## 🎯 Result

After updating:
- ✅ All locations are within West Side Birmingham boundaries
- ✅ All reports reference West Side locations
- ✅ Map will show reports in the correct communities
- ✅ Risk calculations will work correctly
- ✅ Neighborhood issues match the communities

Your map and data are now aligned! 🗺️
