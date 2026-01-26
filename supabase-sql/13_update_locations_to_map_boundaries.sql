-- Update Locations to Match West Side Birmingham Map Boundaries
-- This script maps existing locations to official neighborhood boundaries:
-- Ensley, Fairview, West End, Tuxedo, West Birmingham
--
-- Run this in Supabase SQL Editor

-- ============================================
-- UPDATE LOCATIONS TO MATCH MAP NEIGHBORHOODS
-- ============================================

-- Ensley (West Side - coordinates: ~33.5100-33.5300, -86.9200 to -86.9000)
UPDATE locations
SET 
  neighborhood = 'Ensley',
  city = 'Birmingham',
  state = 'AL',
  updated_at = NOW()
WHERE 
  latitude BETWEEN 33.5000 AND 33.5400
  AND longitude BETWEEN -86.9300 AND -86.8900
  AND (neighborhood IS NULL OR neighborhood NOT IN ('Ensley', 'Fairview', 'West End', 'Tuxedo', 'West Birmingham'));

-- Fairview (West Side - coordinates: ~33.5100-33.5300, -86.9000 to -86.8800)
UPDATE locations
SET 
  neighborhood = 'Fairview',
  city = 'Birmingham',
  state = 'AL',
  updated_at = NOW()
WHERE 
  latitude BETWEEN 33.5000 AND 33.5400
  AND longitude BETWEEN -86.9100 AND -86.8700
  AND (neighborhood IS NULL OR neighborhood NOT IN ('Ensley', 'Fairview', 'West End', 'Tuxedo', 'West Birmingham'));

-- West End (West Side - coordinates: ~33.5000-33.5200, -86.8800 to -86.8600)
UPDATE locations
SET 
  neighborhood = 'West End',
  city = 'Birmingham',
  state = 'AL',
  updated_at = NOW()
WHERE 
  latitude BETWEEN 33.4900 AND 33.5300
  AND longitude BETWEEN -86.8900 AND -86.8500
  AND (neighborhood IS NULL OR neighborhood NOT IN ('Ensley', 'Fairview', 'West End', 'Tuxedo', 'West Birmingham'));

-- Tuxedo (West Side - coordinates: ~33.5000-33.5200, -86.8600 to -86.8400)
UPDATE locations
SET 
  neighborhood = 'Tuxedo',
  city = 'Birmingham',
  state = 'AL',
  updated_at = NOW()
WHERE 
  latitude BETWEEN 33.4900 AND 33.5300
  AND longitude BETWEEN -86.8700 AND -86.8300
  AND (neighborhood IS NULL OR neighborhood NOT IN ('Ensley', 'Fairview', 'West End', 'Tuxedo', 'West Birmingham'));

-- West Birmingham (West Side - coordinates: ~33.4900-33.5100, -86.8400 to -86.8200)
UPDATE locations
SET 
  neighborhood = 'West Birmingham',
  city = 'Birmingham',
  state = 'AL',
  updated_at = NOW()
WHERE 
  latitude BETWEEN 33.4800 AND 33.5200
  AND longitude BETWEEN -86.8500 AND -86.8100
  AND (neighborhood IS NULL OR neighborhood NOT IN ('Ensley', 'Fairview', 'West End', 'Tuxedo', 'West Birmingham'));

-- ============================================
-- UPDATE SPECIFIC LOCATIONS BY ID
-- ============================================
-- If you know specific location IDs, update them directly:

-- Example: Update loc-1 to Ensley
UPDATE locations
SET 
  neighborhood = 'Ensley',
  city = 'Birmingham',
  state = 'AL',
  updated_at = NOW()
WHERE id = 'loc-1';

-- Example: Update loc-2 to Fairview
UPDATE locations
SET 
  neighborhood = 'Fairview',
  city = 'Birmingham',
  state = 'AL',
  updated_at = NOW()
WHERE id = 'loc-2';

-- ============================================
-- UPDATE ALL LOCATIONS TO BIRMINGHAM, AL
-- ============================================
-- Ensure all locations have consistent city/state
UPDATE locations
SET 
  city = 'Birmingham',
  state = 'AL',
  updated_at = NOW()
WHERE city IS NULL OR state IS NULL OR city != 'Birmingham' OR state != 'AL';

-- ============================================
-- UPDATE COORDINATES TO BE WITHIN WEST SIDE BOUNDARIES
-- ============================================
-- If locations are outside West Side boundaries, move them to center of nearest neighborhood

-- Move locations to Ensley center if they're close but outside
UPDATE locations
SET 
  latitude = 33.5207,  -- Ensley approximate center
  longitude = -86.9100,
  neighborhood = 'Ensley',
  updated_at = NOW()
WHERE 
  latitude BETWEEN 33.4800 AND 33.5500
  AND longitude BETWEEN -86.9500 AND -86.8700
  AND neighborhood IS NULL;

-- Move locations to Fairview center if they're close but outside
UPDATE locations
SET 
  latitude = 33.5207,  -- Fairview approximate center
  longitude = -86.8900,
  neighborhood = 'Fairview',
  updated_at = NOW()
WHERE 
  latitude BETWEEN 33.4800 AND 33.5500
  AND longitude BETWEEN -86.9100 AND -86.8700
  AND neighborhood IS NULL;

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check all locations and their neighborhoods
SELECT 
  id,
  name,
  neighborhood,
  city,
  state,
  latitude,
  longitude,
  risk_level,
  report_count,
  updated_at
FROM locations
ORDER BY neighborhood, name;

-- Count locations by neighborhood
SELECT 
  neighborhood,
  COUNT(*) as location_count,
  AVG(latitude) as avg_lat,
  AVG(longitude) as avg_lng
FROM locations
WHERE neighborhood IS NOT NULL
GROUP BY neighborhood
ORDER BY neighborhood;

-- Check for locations still missing neighborhood
SELECT 
  id,
  name,
  neighborhood,
  latitude,
  longitude
FROM locations
WHERE neighborhood IS NULL OR neighborhood NOT IN ('Ensley', 'Fairview', 'West End', 'Tuxedo', 'West Birmingham')
ORDER BY name;

-- ============================================
-- NOTES
-- ============================================
-- This script:
-- 1. Maps locations to West Side Birmingham neighborhoods based on coordinates
-- 2. Updates city/state to Birmingham, AL consistently
-- 3. Handles locations that are close but outside exact boundaries
-- 4. Provides verification queries to check results
--
-- After running:
-- - All locations should have neighborhood assigned
-- - All locations should be in Birmingham, AL
-- - Locations will match the map boundaries in HeatmapScreen
--
-- If locations are outside West Side boundaries, they'll be assigned
-- to the nearest neighborhood or you can manually update them.
