-- Add council_district field to locations table
ALTER TABLE locations 
ADD COLUMN IF NOT EXISTS council_district INTEGER;

-- Add council_district field to neighborhood_issues table
-- Note: We'll keep neighborhood for backward compatibility, but add district
ALTER TABLE neighborhood_issues 
ADD COLUMN IF NOT EXISTS council_district INTEGER;

-- Add council_district field to users table (optional, for municipal users)
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS council_district INTEGER;

-- Create index for council_district lookups
CREATE INDEX IF NOT EXISTS idx_locations_council_district ON locations(council_district);
CREATE INDEX IF NOT EXISTS idx_neighborhood_issues_council_district ON neighborhood_issues(council_district);
CREATE INDEX IF NOT EXISTS idx_users_council_district ON users(council_district);

-- Add comment for documentation
COMMENT ON COLUMN locations.council_district IS 'Birmingham City Council District number (6, 7, 8, or 9)';
COMMENT ON COLUMN neighborhood_issues.council_district IS 'Birmingham City Council District number (6, 7, 8, or 9)';
COMMENT ON COLUMN users.council_district IS 'Birmingham City Council District number (6, 7, 8, or 9) - primarily for municipal users';
