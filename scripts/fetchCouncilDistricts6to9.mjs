/**
 * Fetch Official Birmingham City Council Districts 6-9
 * 
 * Downloads polygon boundaries from City of Birmingham ArcGIS REST service
 * and saves them as GeoJSON for use in the app.
 * 
 * Usage: node scripts/fetchCouncilDistricts6to9.mjs
 */

const BASE_URL = "https://gisweb.birminghamal.gov/arcgis/rest/services/CRM/311Application/FeatureServer/11";
const TARGET_DISTRICTS = [6, 7, 8, 9];
const OUTPUT_FILE = "src/data/bham_council_districts_6_9.json";

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

/**
 * Fetch layer metadata to discover the district field name
 */
async function discoverDistrictField(retryCount = 0) {
  const metadataUrl = `${BASE_URL}?f=json`;

  try {
    console.log(`\n🔍 Fetching layer metadata...`);
    console.log(`   URL: ${metadataUrl}`);

    const response = await fetch(metadataUrl);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    if (data.error) {
      throw new Error(`ArcGIS error: ${data.error.message || JSON.stringify(data.error)}`);
    }

    // Look for district field in order of preference
    const fieldCandidates = ["DISTRICT", "DIST", "DISTRICTNO", "COUNCILDIST", "COUNCIL_DIST"];
    const fields = data.fields || [];

    for (const candidate of fieldCandidates) {
      const field = fields.find(f => 
        f.name && f.name.toUpperCase() === candidate.toUpperCase()
      );
      if (field) {
        console.log(`   ✅ Found district field: "${field.name}" (type: ${field.type})`);
        return {
          name: field.name,
          type: field.type,
          allFields: fields.map(f => f.name),
        };
      }
    }

    // If no exact match, look for any field containing "district" or "dist"
    const districtLikeField = fields.find(f => 
      f.name && (f.name.toUpperCase().includes("DISTRICT") || f.name.toUpperCase().includes("DIST"))
    );

    if (districtLikeField) {
      console.log(`   ⚠️  Found similar field: "${districtLikeField.name}" (type: ${districtLikeField.type})`);
      return {
        name: districtLikeField.name,
        type: districtLikeField.type,
        allFields: fields.map(f => f.name),
      };
    }

    // No district field found
    throw new Error(
      `No district field found. Available fields: ${fields.map(f => f.name).join(", ")}`
    );

  } catch (error) {
    console.error(`   ❌ Error fetching metadata:`, error.message);
    
    // Retry once on network errors
    if (retryCount === 0 && (error.message.includes("fetch") || error.message.includes("network"))) {
      console.log(`   🔄 Retrying...`);
      await new Promise(resolve => setTimeout(resolve, 1000));
      return discoverDistrictField(1);
    }
    
    throw error;
  }
}

/**
 * Fetch districts 6-9 as GeoJSON
 */
async function fetchDistricts(districtField, retryCount = 0) {
  // Build WHERE clause - handle both numeric and string types
  const isStringType = districtField.type === "esriFieldTypeString" || 
                       districtField.type === "String";
  
  let whereClause;
  if (isStringType) {
    whereClause = `${districtField.name} IN ('6','7','8','9')`;
  } else {
    whereClause = `${districtField.name} IN (6,7,8,9)`;
  }

  const queryUrl = `${BASE_URL}/query` +
    `?where=${encodeURIComponent(whereClause)}` +
    `&outFields=*` +
    `&returnGeometry=true` +
    `&outSR=4326` +
    `&f=geojson`;

  try {
    console.log(`\n🔍 Fetching districts 6-9...`);
    console.log(`   Field: ${districtField.name} (${districtField.type})`);
    console.log(`   WHERE: ${whereClause}`);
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
      throw new Error(`No features found for districts 6-9`);
    }

    console.log(`   ✅ Found ${data.features.length} district feature(s)`);

    // Log sample properties from first feature
    if (data.features.length > 0) {
      const firstFeature = data.features[0];
      const properties = firstFeature.properties || {};
      console.log(`   📋 Sample properties:`, Object.keys(properties).join(", "));
      console.log(`   📋 District value:`, properties[districtField.name]);
    }

    return data;

  } catch (error) {
    console.error(`   ❌ Error fetching districts:`, error.message);
    
    // Retry once on network errors
    if (retryCount === 0 && (error.message.includes("fetch") || error.message.includes("network"))) {
      console.log(`   🔄 Retrying...`);
      await new Promise(resolve => setTimeout(resolve, 1000));
      return fetchDistricts(districtField, 1);
    }
    
    throw error;
  }
}

/**
 * Main function
 */
async function main() {
  console.log("🏛️  Fetching Official Birmingham City Council Districts 6-9");
  console.log("=".repeat(60));
  console.log(`Layer: ${BASE_URL}`);
  console.log(`Target Districts: ${TARGET_DISTRICTS.join(", ")}`);
  console.log(`Output: ${OUTPUT_FILE}`);

  try {
    // Step 1: Discover district field
    const districtField = await discoverDistrictField();
    
    // Step 2: Fetch districts
    const geoJsonData = await fetchDistricts(districtField);

    // Step 3: Save to file
    const outputPath = path.join(projectRoot, OUTPUT_FILE);
    const outputDir = path.dirname(outputPath);
    
    // Ensure directory exists
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(outputPath, JSON.stringify(geoJsonData, null, 2), "utf8");

    // Summary
    console.log("\n" + "=".repeat(60));
    console.log("📊 Summary:");
    console.log(`   ✅ District field: "${districtField.name}"`);
    console.log(`   ✅ Features fetched: ${geoJsonData.features.length}`);
    console.log(`   💾 Saved to: ${OUTPUT_FILE}`);
    
    // Show which districts were found
    const foundDistricts = geoJsonData.features.map(f => {
      const distValue = f.properties?.[districtField.name];
      return distValue !== undefined ? distValue : "Unknown";
    });
    console.log(`   📍 Districts found: ${foundDistricts.join(", ")}`);
    
    if (geoJsonData.features.length < TARGET_DISTRICTS.length) {
      console.log(`\n⚠️  Warning: Expected ${TARGET_DISTRICTS.length} districts, found ${geoJsonData.features.length}`);
    } else {
      console.log(`\n✅ All districts fetched successfully!`);
    }

  } catch (error) {
    console.error("\n❌ Fatal error:", error.message);
    process.exit(1);
  }
}

// Run the script
main().catch(error => {
  console.error("\n❌ Fatal error:", error);
  process.exit(1);
});
