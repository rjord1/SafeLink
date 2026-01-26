/**
 * Assign Council Districts to Locations
 * 
 * This script reads locations from the database and assigns council districts
 * based on the actual district boundaries from bham_council_districts_6_9.json
 * 
 * Usage: node scripts/assignDistrictsToLocations.mjs
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createClient } from "@supabase/supabase-js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

// Load environment variables from .env file
// Expo uses EXPO_PUBLIC_ prefix for environment variables
const envPath = path.join(projectRoot, ".env");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf8");
  envContent.split("\n").forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#")) {
      const [key, ...valueParts] = trimmed.split("=");
      if (key && valueParts.length > 0) {
        const value = valueParts.join("=").replace(/^["']|["']$/g, "");
        process.env[key.trim()] = value.trim();
      }
    }
  });
}

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim();

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error("❌ Missing Supabase credentials in .env file");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/**
 * Check if a point is inside a polygon (Ray casting algorithm)
 */
function isPointInPolygon(point, polygon) {
  if (!polygon || polygon.length < 3) return false;
  
  const [x, y] = point;
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];

    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }

  return inside;
}

/**
 * Load district boundaries from GeoJSON
 */
function loadDistricts() {
  try {
    const districtsPath = path.join(projectRoot, "src/data/bham_council_districts_6_9.json");
    const districtsData = JSON.parse(fs.readFileSync(districtsPath, "utf8"));
    
    if (!districtsData.features || districtsData.features.length === 0) {
      throw new Error("No district features found in GeoJSON");
    }
    
    const districts = districtsData.features.map(feature => ({
      districtNumber: feature.properties?.DISTRICT || feature.id,
      coordinates: feature.geometry?.coordinates?.[0] || [], // Polygon coordinates
    }));
    
    console.log(`✅ Loaded ${districts.length} districts from GeoJSON`);
    return districts;
  } catch (error) {
    console.error("❌ Error loading districts:", error.message);
    process.exit(1);
  }
}

/**
 * Get district number for a point
 */
function getDistrictForPoint(latitude, longitude, districts) {
  const point = [longitude, latitude];
  
  for (const district of districts) {
    if (isPointInPolygon(point, district.coordinates)) {
      return district.districtNumber;
    }
  }
  
  return null;
}

/**
 * Main function
 */
async function main() {
  console.log("🏛️  Assigning Council Districts to Locations");
  console.log("=".repeat(60));
  
  // Load district boundaries
  const districts = loadDistricts();
  
  // Fetch all locations from database
  console.log("\n📥 Fetching locations from database...");
  const { data: locations, error: fetchError } = await supabase
    .from("locations")
    .select("id, name, latitude, longitude, council_district");
  
  if (fetchError) {
    console.error("❌ Error fetching locations:", fetchError.message);
    process.exit(1);
  }
  
  if (!locations || locations.length === 0) {
    console.log("⚠️  No locations found in database");
    return;
  }
  
  console.log(`   Found ${locations.length} locations`);
  
  // Assign districts
  console.log("\n🔍 Assigning districts...");
  const updates = [];
  let assigned = 0;
  let unassigned = 0;
  
  for (const location of locations) {
    if (!location.latitude || !location.longitude) {
      console.log(`   ⚠️  ${location.name} (${location.id}): Missing coordinates`);
      unassigned++;
      continue;
    }
    
    const districtNumber = getDistrictForPoint(
      location.latitude,
      location.longitude,
      districts
    );
    
    if (districtNumber) {
      // Only update if district has changed
      if (location.council_district !== districtNumber) {
        updates.push({
          id: location.id,
          district: districtNumber,
        });
        console.log(`   ✅ ${location.name}: District ${districtNumber}`);
        assigned++;
      } else {
        console.log(`   ℹ️  ${location.name}: Already District ${districtNumber}`);
      }
    } else {
      console.log(`   ⚠️  ${location.name} (${location.id}): Not in any district`);
      unassigned++;
    }
  }
  
  // Update database
  if (updates.length > 0) {
    console.log(`\n💾 Updating ${updates.length} locations in database...`);
    
    for (const update of updates) {
      const { error } = await supabase
        .from("locations")
        .update({ council_district: update.district })
        .eq("id", update.id);
      
      if (error) {
        console.error(`   ❌ Error updating ${update.id}:`, error.message);
      }
    }
    
    console.log(`   ✅ Updated ${updates.length} locations`);
  } else {
    console.log("\n✅ All locations already have correct districts assigned");
  }
  
  // Summary
  console.log("\n" + "=".repeat(60));
  console.log("📊 Summary:");
  console.log(`   ✅ Assigned: ${assigned}`);
  console.log(`   ⚠️  Unassigned: ${unassigned}`);
  console.log(`   💾 Updated: ${updates.length}`);
  
  // Show distribution by district
  const { data: distribution } = await supabase
    .from("locations")
    .select("council_district")
    .not("council_district", "is", null);
  
  if (distribution) {
    const districtCounts = {};
    distribution.forEach(loc => {
      const dist = loc.council_district;
      districtCounts[dist] = (districtCounts[dist] || 0) + 1;
    });
    
    console.log("\n📍 Distribution by District:");
    Object.keys(districtCounts).sort().forEach(dist => {
      console.log(`   District ${dist}: ${districtCounts[dist]} locations`);
    });
  }
}

// Run the script
main().catch(error => {
  console.error("\n❌ Fatal error:", error);
  process.exit(1);
});
