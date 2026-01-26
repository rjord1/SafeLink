/**
 * Community Boundaries for West Side Birmingham, Alabama
 * 
 * This file supports both:
 * 1. Official boundaries from birmingham_official_boundaries.geojson (preferred)
 * 2. Fallback placeholder boundaries if GeoJSON not available
 * 
 * Risk levels are calculated dynamically based on reports in each area
 */

// Try to load official boundaries from GeoJSON file
// Note: In React Native, we'll load this dynamically or use a different approach
// For now, we'll check if the file exists and load it
let officialBoundaries = null;

// Function to load official boundaries (called from HeatmapScreen after fetching)
export function loadOfficialBoundaries(boundariesData) {
  if (boundariesData && boundariesData.features) {
    officialBoundaries = boundariesData.features.map(feature => ({
      id: feature.properties?.NAME?.toLowerCase().replace(/\s+/g, '-') || 
          feature.properties?.OBJECTID?.toString() || 
          'unknown',
      name: feature.properties?.NAME || 'Unknown',
      riskLevel: 'low', // Will be calculated dynamically
      coordinates: feature.geometry?.coordinates?.[0] || [], // Polygon coordinates
      properties: feature.properties,
    }));
    console.log('✅ Loaded official Birmingham boundaries:', officialBoundaries.length, 'communities');
    return officialBoundaries;
  }
  return null;
}

// Try to import if file exists (will fail gracefully if not)
// Note: React Native can load .json files but not .geojson files directly
// The HeatmapScreen component will load the boundaries dynamically
// This is just a fallback attempt
try {
  // Try as .json first (if file was renamed)
  const boundariesData = require('./birmingham_official_boundaries.json');
  if (boundariesData && boundariesData.features && boundariesData.features.length > 0) {
    officialBoundaries = boundariesData.features.map(feature => {
      // GeoJSON Polygon coordinates are: [[[lng, lat], ...]]
      // The first array is the outer ring
      const coords = feature.geometry?.coordinates?.[0] || [];
      
      return {
        id: feature.properties?.NAME?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 
            feature.properties?.OBJECTID?.toString() || 
            'unknown',
        name: feature.properties?.NAME || 'Unknown',
        riskLevel: 'low', // Will be calculated dynamically
        coordinates: coords, // Array of [lng, lat] pairs
        properties: feature.properties,
      };
    });
    console.log('✅ Loaded official Birmingham boundaries:', officialBoundaries.length, 'communities');
    console.log('   Communities:', officialBoundaries.map(c => c.name).join(', '));
  }
} catch (error) {
  // File doesn't exist or can't be loaded - that's okay, HeatmapScreen will load it dynamically
  // Or will use fallback boundaries
}

// Fallback placeholder boundaries (used if official boundaries not available)
const fallbackBoundaries = [
  {
    id: "ensley",
    name: "Ensley",
    riskLevel: "medium",
    coordinates: [
      [-86.9200, 33.5100],
      [-86.9000, 33.5100],
      [-86.9000, 33.5300],
      [-86.9200, 33.5300],
      [-86.9200, 33.5100],
    ],
  },
  {
    id: "fairview",
    name: "Fairview",
    riskLevel: "low",
    coordinates: [
      [-86.9000, 33.5100],
      [-86.8800, 33.5100],
      [-86.8800, 33.5300],
      [-86.9000, 33.5300],
      [-86.9000, 33.5100],
    ],
  },
  {
    id: "west-end",
    name: "West End",
    riskLevel: "high",
    coordinates: [
      [-86.8800, 33.5000],
      [-86.8600, 33.5000],
      [-86.8600, 33.5200],
      [-86.8800, 33.5200],
      [-86.8800, 33.5000],
    ],
  },
  {
    id: "tuxedo",
    name: "Tuxedo",
    riskLevel: "low",
    coordinates: [
      [-86.8600, 33.5000],
      [-86.8400, 33.5000],
      [-86.8400, 33.5200],
      [-86.8600, 33.5200],
      [-86.8600, 33.5000],
    ],
  },
  {
    id: "west-birmingham",
    name: "West Birmingham",
    riskLevel: "medium",
    coordinates: [
      [-86.8400, 33.4900],
      [-86.8200, 33.4900],
      [-86.8200, 33.5100],
      [-86.8400, 33.5100],
      [-86.8400, 33.4900],
    ],
  },
];

// Export communities (use official if available, else fallback)
export const westSideBirminghamCommunities = officialBoundaries || fallbackBoundaries;

/**
 * Calculate risk level for a community based on reports
 * @param {Array} reports - Array of reports with coordinates
 * @param {Object} community - Community object with coordinates polygon
 * @returns {string} - Risk level: 'low', 'medium', or 'high'
 */
export function calculateCommunityRisk(reports, community) {
  // Filter reports within this community's boundaries
  const reportsInCommunity = reports.filter((report) => {
    if (!report.latitude || !report.longitude) return false;
    return isPointInPolygon([report.longitude, report.latitude], community.coordinates);
  });

  // Count reports by severity
  const highSeverityCount = reportsInCommunity.filter((r) => r.severity === "high").length;
  const mediumSeverityCount = reportsInCommunity.filter((r) => r.severity === "medium").length;
  const totalReports = reportsInCommunity.length;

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
