/**
 * Fetch Official Birmingham Community/Neighborhood Boundaries
 * 
 * Downloads polygon boundaries from City of Birmingham ArcGIS REST service
 * and saves them as GeoJSON for use in the app.
 * 
 * Usage: node scripts/fetchBhamBoundaries.mjs
 */

const BASE_URL = "https://gisweb.birminghamal.gov/arcgis/rest/services/EssentialsPublic/MapServer";
const LAYER_ID = 12; // 12 = Neighborhoods, 11 = Communities
// Note: "West Birmingham" may not exist as a single neighborhood
// Try alternative names if needed: "West Birmingham", "Westside", "West Birmingham Community"
const TARGET_NAMES = ["Ensley", "Fairview", "West End", "Tuxedo", "West Birmingham", "Westside"];
const OUTPUT_FILE = "src/data/birmingham_official_boundaries.geojson";

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

/**
 * Fetch boundary for a single neighborhood
 */
async function fetchBoundary(targetName, retryCount = 0) {
  const queryUrl = `${BASE_URL}/${LAYER_ID}/query` +
    `?where=${encodeURIComponent(`NAME LIKE '%${targetName}%'`)}` +
    `&outFields=NAME,NUM,AREATYPE,AREATYPE_TEXT,OBJECTID` +
    `&returnGeometry=true` +
    `&outSR=4326` +
    `&f=geojson`;

  try {
    console.log(`\n🔍 Fetching boundary for: ${targetName}`);
    console.log(`   URL: ${queryUrl}`);

    const response = await fetch(queryUrl);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    if (data.error) {
      throw new Error(`ArcGIS error: ${data.error.message || JSON.stringify(data.error)}`);
    }

    if (!data.features || data.features.length === 0) {
      console.warn(`   ⚠️  No features found for "${targetName}"`);
      return null;
    }

    // Find best match (exact case-insensitive match first, else first feature)
    let bestMatch = data.features[0];
    for (const feature of data.features) {
      const featureName = feature.properties?.NAME || "";
      if (featureName.toLowerCase() === targetName.toLowerCase()) {
        bestMatch = feature;
        break;
      }
    }

    const matchedName = bestMatch.properties?.NAME || "Unknown";
    console.log(`   ✅ Found: "${matchedName}" (${data.features.length} feature${data.features.length !== 1 ? 's' : ''})`);

    return {
      target: targetName,
      matched: matchedName,
      feature: bestMatch,
      count: data.features.length,
    };

  } catch (error) {
    console.error(`   ❌ Error fetching "${targetName}":`, error.message);
    
    // Retry once on network errors
    if (retryCount === 0 && (error.message.includes("fetch") || error.message.includes("network"))) {
      console.log(`   🔄 Retrying...`);
      await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
      return fetchBoundary(targetName, 1);
    }
    
    return null;
  }
}

/**
 * Main function
 */
async function main() {
  console.log("🏙️  Fetching Official Birmingham Neighborhood Boundaries");
  console.log("=" .repeat(60));
  console.log(`Layer: ${LAYER_ID} (${LAYER_ID === 12 ? 'Neighborhoods' : 'Communities'})`);
  console.log(`Targets: ${TARGET_NAMES.join(", ")}`);
  console.log(`Output: ${OUTPUT_FILE}`);

  const results = [];
  const features = [];

  // Fetch boundaries for each target
  for (const targetName of TARGET_NAMES) {
    const result = await fetchBoundary(targetName);
    if (result) {
      results.push(result);
      features.push(result.feature);
    }
    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 200));
  }

  // Create GeoJSON FeatureCollection
  const featureCollection = {
    type: "FeatureCollection",
    features: features,
  };

  // Save to file
  const outputPath = path.join(projectRoot, OUTPUT_FILE);
  const outputDir = path.dirname(outputPath);
  
  // Ensure directory exists
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  fs.writeFileSync(outputPath, JSON.stringify(featureCollection, null, 2), "utf8");

  // Summary
  console.log("\n" + "=".repeat(60));
  console.log("📊 Summary:");
  console.log(`   ✅ Successfully fetched: ${results.length}/${TARGET_NAMES.length} boundaries`);
  
  results.forEach(r => {
    console.log(`   • ${r.target} → "${r.matched}" (${r.count} match${r.count !== 1 ? 'es' : ''})`);
  });

  console.log(`\n💾 Saved to: ${OUTPUT_FILE}`);
  console.log(`   Total features: ${features.length}`);
  
  if (results.length < TARGET_NAMES.length) {
    console.log(`\n⚠️  Warning: Some boundaries were not found.`);
    console.log(`   You may need to check the exact names in the city's GIS system.`);
  } else {
    console.log(`\n✅ All boundaries fetched successfully!`);
  }
}

// Run the script
main().catch(error => {
  console.error("\n❌ Fatal error:", error);
  process.exit(1);
});
