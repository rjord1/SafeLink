/**
 * Update Location Data in Supabase
 * 
 * This script helps update location data in your database.
 * You can use it to:
 * - Add missing coordinates
 * - Update location names/addresses
 * - Recalculate risk levels
 * - Map locations to neighborhoods
 * 
 * Usage: node scripts/updateLocations.mjs
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

// Load environment variables
const envPath = path.join(projectRoot, '.env');
let SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
let SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

// Try to load from .env file if not in environment
if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  try {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const envLines = envContent.split('\n');
    envLines.forEach(line => {
      const [key, ...valueParts] = line.split('=');
      if (key && valueParts.length > 0) {
        const value = valueParts.join('=').trim();
        if (key.trim() === 'EXPO_PUBLIC_SUPABASE_URL') {
          SUPABASE_URL = value;
        } else if (key.trim() === 'EXPO_PUBLIC_SUPABASE_ANON_KEY') {
          SUPABASE_ANON_KEY = value;
        }
      }
    });
  } catch (error) {
    console.error('Could not read .env file:', error.message);
  }
}

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('❌ Missing Supabase credentials!');
  console.error('   Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/**
 * Get all locations
 */
async function getAllLocations() {
  const { data, error } = await supabase
    .from('locations')
    .select('*')
    .order('name');

  if (error) throw error;
  return data || [];
}

/**
 * Update a location
 */
async function updateLocation(id, updates) {
  const { data, error } = await supabase
    .from('locations')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Update risk levels based on report count
 */
async function recalculateRiskLevels() {
  console.log('\n🔄 Recalculating risk levels based on report count...');
  
  const locations = await getAllLocations();
  let updated = 0;

  for (const location of locations) {
    const reportCount = location.report_count || 0;
    let riskLevel = 'low';
    
    if (reportCount >= 10) {
      riskLevel = 'high';
    } else if (reportCount >= 5) {
      riskLevel = 'medium';
    }

    if (location.risk_level !== riskLevel) {
      await updateLocation(location.id, { risk_level: riskLevel });
      console.log(`   ✅ ${location.name}: ${location.risk_level} → ${riskLevel} (${reportCount} reports)`);
      updated++;
    }
  }

  console.log(`\n✅ Updated ${updated} location risk levels`);
  return updated;
}

/**
 * Add coordinates to locations missing them
 */
async function addMissingCoordinates() {
  console.log('\n📍 Checking for locations missing coordinates...');
  
  const locations = await getAllLocations();
  const missingCoords = locations.filter(
    loc => !loc.latitude || !loc.longitude || loc.latitude === 0 || loc.longitude === 0
  );

  if (missingCoords.length === 0) {
    console.log('   ✅ All locations have coordinates');
    return 0;
  }

  console.log(`   ⚠️  Found ${missingCoords.length} locations missing coordinates:`);
  missingCoords.forEach(loc => {
    console.log(`      - ${loc.name} (${loc.id})`);
  });

  console.log('\n   💡 To add coordinates:');
  console.log('      1. Use geocoding service (Google Maps Geocoding API, etc.)');
  console.log('      2. Or manually update in Supabase SQL Editor');
  console.log('      3. Or use the SQL script: supabase-sql/10_update_locations.sql');

  return missingCoords.length;
}

/**
 * Map locations to neighborhoods based on coordinates
 */
async function mapToNeighborhoods() {
  console.log('\n🗺️  Mapping locations to West Side Birmingham neighborhoods...');
  
  const locations = await getAllLocations();
  let updated = 0;

  // Neighborhood boundaries (simplified rectangles for mapping)
  const neighborhoods = [
    { name: 'Ensley', latMin: 33.5100, latMax: 33.5300, lngMin: -86.9200, lngMax: -86.9000 },
    { name: 'Fairview', latMin: 33.5100, latMax: 33.5300, lngMin: -86.9000, lngMax: -86.8800 },
    { name: 'Arlington-West End', latMin: 33.5000, latMax: 33.5200, lngMin: -86.8800, lngMax: -86.8600 },
    { name: 'Tuxedo', latMin: 33.5000, latMax: 33.5200, lngMin: -86.8600, lngMax: -86.8400 },
  ];

  for (const location of locations) {
    if (!location.latitude || !location.longitude) continue;

    for (const neighborhood of neighborhoods) {
      if (
        location.latitude >= neighborhood.latMin &&
        location.latitude <= neighborhood.latMax &&
        location.longitude >= neighborhood.lngMin &&
        location.longitude <= neighborhood.lngMax
      ) {
        if (location.neighborhood !== neighborhood.name) {
          await updateLocation(location.id, { 
            neighborhood: neighborhood.name,
            city: 'Birmingham',
            state: 'AL',
          });
          console.log(`   ✅ ${location.name} → ${neighborhood.name}`);
          updated++;
        }
        break;
      }
    }
  }

  console.log(`\n✅ Mapped ${updated} locations to neighborhoods`);
  return updated;
}

/**
 * Main function
 */
async function main() {
  console.log('🏙️  Location Data Update Utility');
  console.log('='.repeat(60));

  try {
    // Get current locations
    const locations = await getAllLocations();
    console.log(`\n📊 Found ${locations.length} locations in database`);

    // Show locations missing coordinates
    const missingCoords = await addMissingCoordinates();

    // Recalculate risk levels
    await recalculateRiskLevels();

    // Map to neighborhoods
    await mapToNeighborhoods();

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 Summary:');
    console.log(`   Total locations: ${locations.length}`);
    console.log(`   Missing coordinates: ${missingCoords}`);
    console.log(`   ✅ Risk levels recalculated`);
    console.log(`   ✅ Neighborhoods mapped`);

    console.log('\n💡 To update specific locations:');
    console.log('   1. Use Supabase SQL Editor');
    console.log('   2. Run: supabase-sql/10_update_locations.sql');
    console.log('   3. Or use LocationRepository.update() in your app');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.code) console.error('   Error code:', error.code);
    process.exit(1);
  }
}

// Run the script
main();
