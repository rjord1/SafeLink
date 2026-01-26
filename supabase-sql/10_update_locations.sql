-- Update Location Data
-- Use this script to update existing locations in your database
-- Run in Supabase SQL Editor

-- ============================================
-- OPTION 1: Update specific location by ID
-- ============================================
UPDATE locations
SET 
  name = 'Updated Location Name',
  address = 'Updated Address',
  latitude = 33.5207,  -- New latitude
  longitude = -86.8025, -- New longitude
  neighborhood = 'Updated Neighborhood',
  city = 'Birmingham',
  state = 'AL',
  zip_code = '35203',
  risk_level = 'medium', -- 'low', 'medium', or 'high'
  updated_at = NOW()
WHERE id = 'loc-1'; -- Replace with your location ID

-- ============================================
-- OPTION 2: Update multiple locations
-- ============================================
UPDATE locations
SET 
  risk_level = 'high',
  updated_at = NOW()
WHERE report_count >= 5;

-- ============================================
-- OPTION 3: Add coordinates to locations missing them
-- ============================================
-- First, check which locations are missing coordinates:
-- SELECT id, name, latitude, longitude FROM locations WHERE latitude IS NULL OR longitude IS NULL;

-- Then update them (example):
UPDATE locations
SET 
  latitude = 33.5207,
  longitude = -86.8025,
  updated_at = NOW()
WHERE id = 'loc-1' AND (latitude IS NULL OR longitude IS NULL);

-- ============================================
-- OPTION 4: Update location based on address (geocoding)
-- ============================================
-- If you have addresses but need coordinates, you'll need to geocode them
-- For now, manually update with known coordinates:

UPDATE locations
SET 
  latitude = 33.5207,  -- Oak Street coordinates
  longitude = -86.8025,
  updated_at = NOW()
WHERE address LIKE '%Oak Street%';

UPDATE locations
SET 
  latitude = 33.5150,  -- Park Avenue coordinates
  longitude = -86.8100,
  updated_at = NOW()
WHERE address LIKE '%Park Avenue%';

-- ============================================
-- OPTION 5: Recalculate risk levels based on report count
-- ============================================
UPDATE locations
SET 
  risk_level = CASE
    WHEN report_count >= 10 THEN 'high'
    WHEN report_count >= 5 THEN 'medium'
    ELSE 'low'
  END,
  updated_at = NOW();

-- ============================================
-- OPTION 6: Update all locations to West Side Birmingham neighborhoods
-- ============================================
-- Map existing locations to official neighborhoods
UPDATE locations
SET 
  neighborhood = 'Ensley',
  city = 'Birmingham',
  state = 'AL',
  updated_at = NOW()
WHERE latitude BETWEEN 33.5100 AND 33.5300 
  AND longitude BETWEEN -86.9200 AND -86.9000;

UPDATE locations
SET 
  neighborhood = 'Fairview',
  city = 'Birmingham',
  state = 'AL',
  updated_at = NOW()
WHERE latitude BETWEEN 33.5100 AND 33.5300 
  AND longitude BETWEEN -86.9000 AND -86.8800;

UPDATE locations
SET 
  neighborhood = 'Arlington-West End',
  city = 'Birmingham',
  state = 'AL',
  updated_at = NOW()
WHERE latitude BETWEEN 33.5000 AND 33.5200 
  AND longitude BETWEEN -86.8800 AND -86.8600;

UPDATE locations
SET 
  neighborhood = 'Tuxedo',
  city = 'Birmingham',
  state = 'AL',
  updated_at = NOW()
WHERE latitude BETWEEN 33.5000 AND 33.5200 
  AND longitude BETWEEN -86.8600 AND -86.8400;

-- ============================================
-- VERIFICATION: Check updated locations
-- ============================================
-- Run this to see all locations:
SELECT 
  id,
  name,
  address,
  latitude,
  longitude,
  neighborhood,
  city,
  state,
  risk_level,
  report_count,
  updated_at
FROM locations
ORDER BY updated_at DESC;
