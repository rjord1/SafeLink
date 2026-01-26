/**
 * Council District Boundaries for Birmingham, Alabama (Districts 6-9)
 * 
 * This file loads and processes council district boundaries from GeoJSON
 * Risk levels are calculated dynamically based on reports in each district
 */

/**
 * Load council districts from GeoJSON data
 * @param {Object} districtsData - GeoJSON FeatureCollection
 * @returns {Array} - Array of district objects with processed coordinates
 */
export function loadCouncilDistricts(districtsData) {
  if (districtsData && districtsData.features) {
    const districts = districtsData.features.map(feature => {
      // GeoJSON Polygon coordinates are: [[[lng, lat], ...]]
      // The first array is the outer ring
      const coords = feature.geometry?.coordinates?.[0] || [];
      
      return {
        id: `district-${feature.properties?.DISTRICT || feature.id || 'unknown'}`,
        districtNumber: feature.properties?.DISTRICT || feature.id || null,
        name: `District ${feature.properties?.DISTRICT || feature.id || 'Unknown'}`,
        councilor: feature.properties?.COUNCILOR || null,
        riskLevel: 'low', // Will be calculated dynamically
        coordinates: coords, // Array of [lng, lat] pairs
        properties: feature.properties,
      };
    });
    console.log('✅ Loaded council districts:', districts.length, 'districts');
    console.log('   Districts:', districts.map(d => d.name).join(', '));
    return districts;
  }
  return null;
}

/**
 * Calculate risk level for a district based on reports
 * @param {Array} reports - Array of reports with coordinates
 * @param {Object} district - District object with coordinates polygon
 * @returns {string} - Risk level: 'low', 'medium', or 'high'
 */
export function calculateDistrictRisk(reports, district) {
  // Filter reports within this district's boundaries
  const reportsInDistrict = reports.filter((report) => {
    if (!report.latitude || !report.longitude) return false;
    return isPointInPolygon([report.longitude, report.latitude], district.coordinates);
  });

  // Count reports by severity
  const highSeverityCount = reportsInDistrict.filter((r) => r.severity === "high").length;
  const mediumSeverityCount = reportsInDistrict.filter((r) => r.severity === "medium").length;
  const totalReports = reportsInDistrict.length;

  // Calculate risk level
  if (totalReports === 0) return "low";
  if (highSeverityCount >= 3 || totalReports >= 10) return "high";
  if (highSeverityCount >= 1 || mediumSeverityCount >= 3 || totalReports >= 5) return "medium";
  return "low";
}

/**
 * Check if a point is inside a polygon (Ray casting algorithm)
 * @param {Array} point - [longitude, latitude]
 * @param {Array} polygon - Array of [longitude, latitude] points
 * @returns {boolean}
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
 * Get color for risk level
 */
export function getRiskColor(riskLevel, opacity = 0.3) {
  switch (riskLevel) {
    case "high":
      return `rgba(255,92,122,${opacity})`; // Red
    case "medium":
      return `rgba(255,159,67,${opacity})`; // Orange
    case "low":
      return `rgba(83,226,166,${opacity})`; // Green
    default:
      return `rgba(106,228,255,${opacity})`; // Blue (default)
  }
}

/**
 * Get border color for risk level
 */
export function getRiskBorderColor(riskLevel) {
  switch (riskLevel) {
    case "high":
      return "rgba(255,92,122,0.8)";
    case "medium":
      return "rgba(255,159,67,0.8)";
    case "low":
      return "rgba(83,226,166,0.8)";
    default:
      return "rgba(106,228,255,0.8)";
  }
}

/**
 * Get district number from a point (latitude, longitude)
 * @param {number} latitude 
 * @param {number} longitude 
 * @param {Array} districts - Array of district objects
 * @returns {number|null} - District number or null if not found
 */
export function getDistrictForPoint(latitude, longitude, districts) {
  if (!districts || districts.length === 0) return null;
  
  const point = [longitude, latitude];
  
  for (const district of districts) {
    if (isPointInPolygon(point, district.coordinates)) {
      return district.districtNumber;
    }
  }
  
  return null;
}
