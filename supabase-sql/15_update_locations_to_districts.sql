-- Update locations table to assign council districts based on coordinates
-- This script uses approximate boundaries for Districts 6-9 in Birmingham
-- Note: For production, you should use a proper point-in-polygon check with the actual district boundaries

-- District 6: Southwest Birmingham (approximate bounds)
UPDATE locations
SET council_district = 6
WHERE latitude BETWEEN 33.45 AND 33.52
  AND longitude BETWEEN -86.95 AND -86.85
  AND council_district IS NULL;

-- District 7: West Birmingham (approximate bounds)
UPDATE locations
SET council_district = 7
WHERE latitude BETWEEN 33.48 AND 33.55
  AND longitude BETWEEN -86.90 AND -86.80
  AND council_district IS NULL;

-- District 8: Northwest Birmingham (approximate bounds)
UPDATE locations
SET council_district = 8
WHERE latitude BETWEEN 33.50 AND 33.58
  AND longitude BETWEEN -86.95 AND -86.85
  AND council_district IS NULL;

-- District 9: North Birmingham (approximate bounds)
UPDATE locations
SET council_district = 9
WHERE latitude BETWEEN 33.52 AND 33.60
  AND longitude BETWEEN -86.90 AND -86.80
  AND council_district IS NULL;

-- Log update results
DO $$
DECLARE
  district_6_count INTEGER;
  district_7_count INTEGER;
  district_8_count INTEGER;
  district_9_count INTEGER;
  unassigned_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO district_6_count FROM locations WHERE council_district = 6;
  SELECT COUNT(*) INTO district_7_count FROM locations WHERE council_district = 7;
  SELECT COUNT(*) INTO district_8_count FROM locations WHERE council_district = 8;
  SELECT COUNT(*) INTO district_9_count FROM locations WHERE council_district = 9;
  SELECT COUNT(*) INTO unassigned_count FROM locations WHERE council_district IS NULL;
  
  RAISE NOTICE 'District assignments:';
  RAISE NOTICE '  District 6: % locations', district_6_count;
  RAISE NOTICE '  District 7: % locations', district_7_count;
  RAISE NOTICE '  District 8: % locations', district_8_count;
  RAISE NOTICE '  District 9: % locations', district_9_count;
  RAISE NOTICE '  Unassigned: % locations', unassigned_count;
END $$;
