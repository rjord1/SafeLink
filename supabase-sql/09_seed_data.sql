-- Seed Data for SafeLink
-- This file populates the database with default users and dummy data for testing
-- Run this AFTER creating all tables (01-08)

-- ============================================
-- 1. INSERT DEFAULT USERS
-- ============================================
INSERT INTO users (id, name, email, type, neighborhood, department, jurisdiction, reports_count, updates_count, reports_reviewed, ai_reports_generated, member_since, created_at, updated_at)
VALUES
  (
    'consumer-1',
    'Sarah Johnson',
    'sarah.johnson@example.com',
    'consumer',
    'Ensley',
    NULL,
    NULL,
    4,
    2,
    0,
    0,
    '2024-01-15',
    NOW(),
    NOW()
  ),
  (
    'municipal-1',
    'Michael Chen',
    'michael.chen@birmingham.gov',
    'municipal',
    NULL,
    'Public Safety Department',
    'Birmingham, AL',
    0,
    0,
    47,
    12,
    '2023-06-01',
    NOW(),
    NOW()
  )
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  email = EXCLUDED.email,
  updated_at = NOW();

-- ============================================
-- 2. INSERT LOCATIONS (West Side Birmingham Communities)
-- ============================================
-- Locations are placed within the official West Side Birmingham boundaries:
-- Ensley, Fairview, West End, Tuxedo, West Birmingham
INSERT INTO locations (id, name, address, latitude, longitude, neighborhood, city, state, zip_code, risk_level, report_count, last_incident_at, created_at, updated_at)
VALUES
  -- Ensley (West Side - coordinates: ~33.5100-33.5300, -86.9200 to -86.9000)
  ('loc-1', 'Ensley Community Center', '123 Ensley Avenue', 33.5200, -86.9100, 'Ensley', 'Birmingham', 'AL', '35218', 'medium', 3, NOW() - INTERVAL '2 days', NOW(), NOW()),
  ('loc-2', 'Ensley Park', '456 19th Street', 33.5150, -86.9150, 'Ensley', 'Birmingham', 'AL', '35218', 'low', 1, NOW() - INTERVAL '5 days', NOW(), NOW()),
  
  -- Fairview (West Side - coordinates: ~33.5100-33.5300, -86.9000 to -86.8800)
  ('loc-3', 'Fairview Elementary Area', '789 Fairview Avenue', 33.5200, -86.8900, 'Fairview', 'Birmingham', 'AL', '35211', 'high', 2, NOW() - INTERVAL '1 day', NOW(), NOW()),
  ('loc-4', 'Fairview Community Park', '321 Fairview Boulevard', 33.5150, -86.8850, 'Fairview', 'Birmingham', 'AL', '35211', 'medium', 2, NOW() - INTERVAL '3 days', NOW(), NOW()),
  
  -- West End (West Side - coordinates: ~33.5000-33.5200, -86.8800 to -86.8600)
  ('loc-5', 'West End Plaza', '654 Martin Luther King Jr Blvd', 33.5100, -86.8700, 'West End', 'Birmingham', 'AL', '35211', 'low', 1, NOW() - INTERVAL '7 days', NOW(), NOW()),
  ('loc-6', 'West End Community Center', '987 8th Avenue W', 33.5050, -86.8750, 'West End', 'Birmingham', 'AL', '35211', 'high', 3, NOW() - INTERVAL '6 hours', NOW(), NOW()),
  
  -- Tuxedo (West Side - coordinates: ~33.5000-33.5200, -86.8600 to -86.8400)
  ('loc-7', 'Tuxedo Park', '147 Tuxedo Boulevard', 33.5100, -86.8500, 'Tuxedo', 'Birmingham', 'AL', '35211', 'medium', 1, NOW() - INTERVAL '4 days', NOW(), NOW()),
  
  -- West Birmingham (West Side - coordinates: ~33.4900-33.5100, -86.8400 to -86.8200)
  ('loc-8', 'West Birmingham District', '258 Bessemer Road', 33.5000, -86.8300, 'West Birmingham', 'Birmingham', 'AL', '35211', 'low', 1, NOW() - INTERVAL '10 days', NOW(), NOW())
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  neighborhood = EXCLUDED.neighborhood,
  latitude = EXCLUDED.latitude,
  longitude = EXCLUDED.longitude,
  updated_at = NOW();

-- ============================================
-- 3. INSERT REPORTS
-- ============================================
INSERT INTO reports (id, user_id, type, title, description, category, severity, location_id, location_name, latitude, longitude, is_anonymous, status, response_type, escalation_risk, created_at, updated_at)
VALUES
  (
    'r-001',
    'consumer-1',
    'concern',
    'Suspicious vehicle in Ensley',
    'A van has been parked near the community center for 2 days. No plate visible. Neighbors are concerned.',
    'suspicious',
    'medium',
    'loc-1',
    '123 Ensley Avenue, Birmingham, AL',
    33.5200,
    -86.9100,
    true,
    'pending',
    'community_response',
    'low',
    NOW() - INTERVAL '2 days',
    NOW() - INTERVAL '2 days'
  ),
  (
    'r-002',
    'consumer-1',
    'update',
    'Street light out in Ensley',
    'The street light at Ensley Park has been out for a week. Makes it hard to see at night.',
    'traffic',
    'low',
    'loc-2',
    '456 19th Street, Birmingham, AL',
    33.5150,
    -86.9150,
    false,
    'reviewed',
    'city_services',
    'low',
    NOW() - INTERVAL '5 days',
    NOW() - INTERVAL '4 days'
  ),
  (
    'r-003',
    'consumer-1',
    'concern',
    'Possible vandalism in Fairview',
    'Graffiti appeared overnight near Fairview Elementary. Looks like it might be gang-related.',
    'vandalism',
    'medium',
    'loc-3',
    '789 Fairview Avenue, Birmingham, AL',
    33.5200,
    -86.8900,
    true,
    'pending',
    'outreach',
    'low',
    NOW() - INTERVAL '1 day',
    NOW() - INTERVAL '1 day'
  ),
  (
    'r-004',
    'consumer-1',
    'concern',
    'Loud noise complaints in Fairview',
    'Excessive noise from construction work happening late at night near Fairview Park. Disturbing residents.',
    'noise',
    'medium',
    'loc-4',
    '321 Fairview Boulevard, Birmingham, AL',
    33.5150,
    -86.8850,
    false,
    'pending',
    'city_services',
    'low',
    NOW() - INTERVAL '3 days',
    NOW() - INTERVAL '3 days'
  ),
  (
    'r-005',
    'consumer-1',
    'update',
    'Broken playground equipment in West End',
    'The swing set at West End Plaza has a broken chain. Could be dangerous for kids.',
    'other',
    'low',
    'loc-5',
    '654 Martin Luther King Jr Blvd, Birmingham, AL',
    33.5100,
    -86.8700,
    false,
    'reviewed',
    'city_services',
    'low',
    NOW() - INTERVAL '7 days',
    NOW() - INTERVAL '6 days'
  ),
  (
    'r-006',
    'consumer-1',
    'concern',
    'Aggressive panhandling in West End',
    'Someone has been aggressively asking for money near the West End Community Center. Makes residents uncomfortable.',
    'suspicious',
    'high',
    'loc-6',
    '987 8th Avenue W, Birmingham, AL',
    33.5050,
    -86.8750,
    true,
    'pending',
    'crisis_team',
    'medium',
    NOW() - INTERVAL '6 hours',
    NOW() - INTERVAL '6 hours'
  ),
  (
    'r-007',
    'consumer-1',
    'concern',
    'Speeding vehicles in Tuxedo',
    'Cars are speeding through Tuxedo Park area. Very dangerous for pedestrians.',
    'traffic',
    'high',
    'loc-7',
    '147 Tuxedo Boulevard, Birmingham, AL',
    33.5100,
    -86.8500,
    false,
    'pending',
    'city_services',
    'medium',
    NOW() - INTERVAL '4 days',
    NOW() - INTERVAL '4 days'
  ),
  (
    'r-008',
    'consumer-1',
    'update',
    'Community cleanup successful in West Birmingham',
    'The neighborhood cleanup in West Birmingham was a success! Thanks to everyone who participated.',
    'other',
    'low',
    'loc-8',
    '258 Bessemer Road, Birmingham, AL',
    33.5000,
    -86.8300,
    false,
    'resolved',
    'community_response',
    'low',
    NOW() - INTERVAL '10 days',
    NOW() - INTERVAL '9 days'
  )
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  updated_at = NOW();

-- ============================================
-- 4. INSERT AI SUMMARIES
-- ============================================
INSERT INTO ai_summaries (id, report_id, summary_text, keywords, sentiment, confidence_score, categorized_issues, response_type, response_reasoning, escalation_risk, escalation_factors, bias_flags, explanation, confidence_breakdown, created_at)
VALUES
  (
    'ai-001',
    'r-001',
    'Report describes a suspicious vehicle parked for 2 days with no visible license plate. Neighbors are concerned. Low immediate risk, but warrants community awareness.',
    '["suspicious", "vehicle", "parked", "neighbors", "concerned"]'::jsonb,
    'negative',
    0.75,
    '{"suspicious_activity": 1, "community_concern": 1}'::jsonb,
    'community_response',
    'No immediate threat indicators. Best handled through community watch and neighbor communication.',
    'low',
    '["duration_of_concern", "neighbor_reports"]'::jsonb,
    ARRAY[]::TEXT[],
    'This appears to be a community concern rather than an emergency. Community response is appropriate.',
    '{"suspicious_activity": 0.75, "community_concern": 0.80}'::jsonb,
    NOW() - INTERVAL '2 days'
  ),
  (
    'ai-002',
    'r-002',
    'Street light outage reported for one week. Infrastructure issue affecting nighttime visibility and safety.',
    '["street_light", "outage", "infrastructure", "safety"]'::jsonb,
    'neutral',
    0.90,
    '{"infrastructure": 1, "traffic_safety": 1}'::jsonb,
    'city_services',
    'Clear infrastructure maintenance issue. Standard city services response.',
    'low',
    '["duration", "safety_impact"]'::jsonb,
    ARRAY[]::TEXT[],
    'Straightforward infrastructure maintenance request.',
    '{"infrastructure": 0.95, "traffic_safety": 0.85}'::jsonb,
    NOW() - INTERVAL '5 days'
  ),
  (
    'ai-003',
    'r-003',
    'Graffiti vandalism reported near Fairview Elementary. Possible gang-related markings. Community impact concern.',
    '["vandalism", "graffiti", "school", "gang_related"]'::jsonb,
    'negative',
    0.70,
    '{"vandalism": 1, "community_impact": 1}'::jsonb,
    'outreach',
    'Vandalism with potential community impact. Outreach and community engagement recommended over punitive response.',
    'low',
    '["location_importance", "community_impact"]'::jsonb,
    ARRAY[]::TEXT[],
    'Vandalism case best addressed through community outreach and engagement.',
    '{"vandalism": 0.80, "community_impact": 0.60}'::jsonb,
    NOW() - INTERVAL '1 day'
  ),
  (
    'ai-004',
    'r-006',
    'Aggressive panhandling near West End Community Center. Residents report feeling uncomfortable. Potential escalation risk if unaddressed.',
    '["panhandling", "community_center", "residents", "uncomfortable", "aggressive"]'::jsonb,
    'negative',
    0.65,
    '{"panhandling": 1, "community_safety": 1, "resident_concern": 1}'::jsonb,
    'crisis_team',
    'Aggressive behavior near community center. Crisis team can assess needs and provide appropriate resources.',
    'medium',
    '["location_sensitivity", "behavior_type", "reported_impact"]'::jsonb,
    ARRAY[]::TEXT[],
    'This situation may benefit from crisis intervention and resource connection rather than law enforcement.',
    '{"panhandling": 0.70, "community_safety": 0.75, "crisis_intervention": 0.50}'::jsonb,
    NOW() - INTERVAL '6 hours'
  ),
  (
    'ai-005',
    'r-007',
    'Speeding vehicles in Tuxedo Park area. High safety risk for pedestrians and residents.',
    '["speeding", "traffic", "pedestrian_safety", "dangerous"]'::jsonb,
    'negative',
    0.85,
    '{"traffic_safety": 1, "pedestrian_risk": 1}'::jsonb,
    'city_services',
    'Traffic safety issue requiring infrastructure or enforcement response. City services can address through traffic calming measures.',
    'medium',
    '["pedestrian_density", "speed_severity", "location_type"]'::jsonb,
    ARRAY[]::TEXT[],
    'Traffic safety concern requiring city services intervention.',
    '{"traffic_safety": 0.90, "pedestrian_risk": 0.80}'::jsonb,
    NOW() - INTERVAL '4 days'
  )
ON CONFLICT (id) DO UPDATE SET
  summary_text = EXCLUDED.summary_text;

-- ============================================
-- 5. UPDATE REPORTS WITH AI SUMMARY IDs
-- ============================================
UPDATE reports SET ai_summary_id = 'ai-001' WHERE id = 'r-001';
UPDATE reports SET ai_summary_id = 'ai-002' WHERE id = 'r-002';
UPDATE reports SET ai_summary_id = 'ai-003' WHERE id = 'r-003';
UPDATE reports SET ai_summary_id = 'ai-004' WHERE id = 'r-006';
UPDATE reports SET ai_summary_id = 'ai-005' WHERE id = 'r-007';

-- ============================================
-- 6. INSERT NEIGHBORHOOD ISSUES (optional)
-- ============================================
INSERT INTO neighborhood_issues (id, neighborhood, category, issue_type, description, severity, report_count, first_reported_at, last_reported_at, trend, created_at, updated_at)
VALUES
  (
    'issue-001',
    'Ensley',
    'suspicious',
    'suspicious_activity',
    'Multiple reports of suspicious activity in Ensley. Community watch recommended.',
    'medium',
    2,
    NOW() - INTERVAL '3 days',
    NOW() - INTERVAL '1 day',
    'stable',
    NOW() - INTERVAL '3 days',
    NOW() - INTERVAL '1 day'
  ),
  (
    'issue-002',
    'West End',
    'suspicious',
    'panhandling',
    'Ongoing concerns about aggressive panhandling near West End Community Center. Needs community response.',
    'high',
    1,
    NOW() - INTERVAL '1 day',
    NOW() - INTERVAL '6 hours',
    'increasing',
    NOW() - INTERVAL '1 day',
    NOW() - INTERVAL '6 hours'
  ),
  (
    'issue-003',
    'Tuxedo',
    'traffic',
    'speeding',
    'Recurring speeding issues in Tuxedo Park area. Infrastructure improvements needed.',
    'high',
    1,
    NOW() - INTERVAL '5 days',
    NOW() - INTERVAL '4 days',
    'stable',
    NOW() - INTERVAL '5 days',
    NOW() - INTERVAL '4 days'
  )
ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  updated_at = NOW();

-- ============================================
-- VERIFICATION QUERIES (uncomment to check)
-- ============================================
-- SELECT COUNT(*) as user_count FROM users;
-- SELECT COUNT(*) as location_count FROM locations;
-- SELECT COUNT(*) as report_count FROM reports;
-- SELECT COUNT(*) as ai_summary_count FROM ai_summaries;
-- SELECT COUNT(*) as issue_count FROM neighborhood_issues;
