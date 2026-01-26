# How to Update Location Data in Database

## Quick Options

### Option 1: Use SQL Script (Recommended)

Run this in **Supabase SQL Editor**:

```sql
-- Update a specific location
UPDATE locations
SET 
  name = 'New Name',
  latitude = 33.5207,
  longitude = -86.8025,
  neighborhood = 'Ensley',
  risk_level = 'medium',
  updated_at = NOW()
WHERE id = 'loc-1';
```

**Full script**: `supabase-sql/10_update_locations.sql`

### Option 2: Use Update Script

Run from terminal:

```bash
npm run update-locations
```

This will:
- ✅ Recalculate risk levels based on report count
- ✅ Map locations to neighborhoods
- ✅ Show locations missing coordinates
- ✅ Provide update suggestions

### Option 3: Update via App Code

Use `LocationRepository.update()`:

```javascript
import { LocationRepository } from './src/database/supabase/LocationRepository';

// Update a location
await LocationRepository.update('loc-1', {
  name: 'Updated Name',
  latitude: 33.5207,
  longitude: -86.8025,
  risk_level: 'high',
});
```

## Common Updates

### 1. Add Missing Coordinates

If locations are missing latitude/longitude:

```sql
UPDATE locations
SET 
  latitude = 33.5207,
  longitude = -86.8025,
  updated_at = NOW()
WHERE id = 'loc-1' 
  AND (latitude IS NULL OR longitude IS NULL);
```

### 2. Update Risk Levels

Based on report count:

```sql
UPDATE locations
SET 
  risk_level = CASE
    WHEN report_count >= 10 THEN 'high'
    WHEN report_count >= 5 THEN 'medium'
    ELSE 'low'
  END,
  updated_at = NOW();
```

### 3. Map to Neighborhoods

Assign locations to West Side neighborhoods:

```sql
UPDATE locations
SET 
  neighborhood = 'Ensley',
  city = 'Birmingham',
  state = 'AL',
  updated_at = NOW()
WHERE latitude BETWEEN 33.5100 AND 33.5300 
  AND longitude BETWEEN -86.9200 AND -86.9000;
```

### 4. Update Multiple Locations

```sql
UPDATE locations
SET 
  city = 'Birmingham',
  state = 'AL',
  updated_at = NOW()
WHERE city IS NULL OR state IS NULL;
```

## Verification

After updating, check your changes:

```sql
SELECT 
  id,
  name,
  latitude,
  longitude,
  neighborhood,
  risk_level,
  report_count,
  updated_at
FROM locations
ORDER BY updated_at DESC;
```

## Using the Update Script

The `update-locations` script provides:

1. **Risk Level Recalculation**
   - Automatically updates risk levels based on report count
   - High: 10+ reports
   - Medium: 5-9 reports
   - Low: <5 reports

2. **Neighborhood Mapping**
   - Maps locations to West Side neighborhoods based on coordinates
   - Updates: Ensley, Fairview, Arlington-West End, Tuxedo

3. **Missing Coordinates Detection**
   - Shows which locations need coordinates
   - Provides guidance on how to add them

## Manual Updates in Supabase

1. Go to Supabase Dashboard
2. Navigate to **Table Editor** → **locations**
3. Click on a location row
4. Edit fields directly
5. Click **Save**

## Bulk Updates

For bulk updates, use SQL:

```sql
-- Update all locations in a neighborhood
UPDATE locations
SET risk_level = 'high'
WHERE neighborhood = 'West End' AND report_count >= 5;

-- Update all locations missing coordinates (set to Birmingham center)
UPDATE locations
SET 
  latitude = 33.5207,
  longitude = -86.8025
WHERE latitude IS NULL OR longitude IS NULL;
```

## Best Practices

1. **Always update `updated_at`** - Helps track when data changed
2. **Verify coordinates** - Make sure lat/lng are valid
3. **Check risk levels** - Recalculate after adding reports
4. **Test updates** - Run SELECT query before UPDATE to verify

## Files

- `supabase-sql/10_update_locations.sql` - SQL update scripts
- `scripts/updateLocations.mjs` - Automated update script
- `src/database/supabase/LocationRepository.js` - Programmatic updates

Choose the method that works best for your needs!
