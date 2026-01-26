/**
 * Location Service
 * Handles location search, geocoding, and validation
 */

import * as Location from "expo-location";

// Default Birmingham coordinates
const DEFAULT_LATITUDE = 33.5207;
const DEFAULT_LONGITUDE = -86.8025;
const DEFAULT_LOCATION_NAME = "Birmingham, AL";

export const LocationService = {
  /**
   * Get current location
   * @returns {Promise<{latitude: number, longitude: number, name: string}>}
   */
  async getCurrentLocation() {
    try {
      // Request permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        console.log("📍 Location permission denied");
        return {
          latitude: DEFAULT_LATITUDE,
          longitude: DEFAULT_LONGITUDE,
          name: DEFAULT_LOCATION_NAME,
        };
      }

      // Get current location
      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      // Reverse geocode to get address
      try {
        const [address] = await Location.reverseGeocodeAsync({
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
        });

        const addressParts = [];
        if (address.street) addressParts.push(address.street);
        if (address.city) addressParts.push(address.city);
        if (address.region) addressParts.push(address.region);

        return {
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
          name: addressParts.length > 0 ? addressParts.join(", ") : DEFAULT_LOCATION_NAME,
        };
      } catch (geocodeError) {
        // If geocoding fails, use coordinates
        return {
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
          name: `${currentLocation.coords.latitude.toFixed(4)}, ${currentLocation.coords.longitude.toFixed(4)}`,
        };
      }
    } catch (error) {
      console.error("Error getting current location:", error);
      return {
        latitude: DEFAULT_LATITUDE,
        longitude: DEFAULT_LONGITUDE,
        name: DEFAULT_LOCATION_NAME,
      };
    }
  },

  /**
   * Get autocomplete suggestions for a location query using Photon API (free, OpenStreetMap-based)
   * Biased towards Birmingham, Alabama area
   * @param {string} query - Address or location name to search
   * @returns {Promise<Array<{latitude: number, longitude: number, name: string}>>}
   */
  async getAutocompleteSuggestions(query) {
    if (!query || query.trim().length < 2) {
      return [];
    }

    try {
      const originalQuery = query.trim();
      const birminghamLat = 33.50;
      const birminghamLon = -86.85;
      
      // Try multiple search strategies to improve house number matching
      const searchQueries = [];
      const queryLower = originalQuery.toLowerCase();
      
      // Strategy 1: Original query with Alabama appended (helps narrow results)
      if (!queryLower.includes("alabama") && !queryLower.includes(" al")) {
        searchQueries.push(`${originalQuery} Alabama`);
      }
      searchQueries.push(originalQuery); // Original query as fallback
      
      // Strategy 2: If query looks like it has a house number, try with "Birmingham" appended
      const hasHouseNumber = /^\d+/.test(originalQuery);
      if (hasHouseNumber && !queryLower.includes("birmingham")) {
        searchQueries.push(`${originalQuery} Birmingham Alabama`);
      }
      
      let allResults = [];
      
      // Try each search query
      for (const searchQuery of searchQueries) {
        const encodedQuery = encodeURIComponent(searchQuery);
        const url = `https://photon.komoot.io/api/?q=${encodedQuery}&limit=15&lat=${birminghamLat}&lon=${birminghamLon}`;
        
        console.log("🔍 Fetching autocomplete from Photon API:", url);
        
        try {
          const response = await fetch(url, {
            method: "GET",
            headers: {
              "Accept": "application/json",
            },
          });

          if (!response.ok) {
            console.error("Photon API error:", response.status, response.statusText);
            continue;
          }

          const data = await response.json();
          
          if (data && data.features && data.features.length > 0) {
            // Transform and add to results
            const transformed = data.features.map((feature) => {
              const props = feature.properties;
              const coords = feature.geometry.coordinates; // [longitude, latitude]
              const lat = coords[1];
              const lon = coords[0];
              
              // Calculate distance from Birmingham center
              const distance = Math.sqrt(
                Math.pow(lat - birminghamLat, 2) + Math.pow(lon - birminghamLon, 2)
              );
              
              // Build a readable address string with house number first
              const addressParts = [];
              if (props.housenumber) addressParts.push(props.housenumber);
              if (props.street) addressParts.push(props.street);
              if (props.name && !props.street && !props.housenumber) addressParts.push(props.name);
              if (props.city) addressParts.push(props.city);
              if (props.state) addressParts.push(props.state);
              
              const displayName = addressParts.length > 0 
                ? addressParts.join(" ")
                : props.name || searchQuery;

              return {
                latitude: lat,
                longitude: lon,
                name: displayName,
                distance: distance,
                city: props.city || "",
                state: props.state || "",
                housenumber: props.housenumber || "",
                street: props.street || props.name || "",
                // Score for relevance
                score: 0,
              };
            });
            
            allResults = allResults.concat(transformed);
          }
        } catch (fetchError) {
          console.error("Error fetching from Photon:", fetchError);
          continue;
        }
      }
      
      if (allResults.length === 0) {
        return [];
      }
      
      // Remove duplicates based on coordinates (within small tolerance)
      const uniqueResults = [];
      const seen = new Set();
      for (const result of allResults) {
        const key = `${result.latitude.toFixed(4)}_${result.longitude.toFixed(4)}`;
        if (!seen.has(key)) {
          seen.add(key);
          uniqueResults.push(result);
        }
      }
      
      // Score results for relevance
      const queryWords = queryLower.split(/\s+/);
      const queryNumber = queryWords.find(w => /^\d+$/.test(w));
      
      uniqueResults.forEach((result) => {
        let score = 0;
        const resultState = (result.state || "").toLowerCase();
        const resultCity = (result.city || "").toLowerCase();
        const resultStreet = result.street.toLowerCase();
        
        // HEAVILY prioritize Alabama results
        if (resultState === "alabama" || resultState === "al") {
          score += 1000;
        } else {
          // Heavily penalize non-Alabama results
          score -= 500;
        }
        
        // Prioritize Birmingham area cities (Pleasant Grove, Ensley, etc.)
        const bhamAreaCities = ["birmingham", "pleasant grove", "ensley", "fairview", "west end", "tuxedo", "west birmingham"];
        if (bhamAreaCities.some(city => resultCity.includes(city))) {
          score += 200;
        }
        
        // STRONG boost if house number matches
        if (result.housenumber && queryNumber) {
          if (result.housenumber === queryNumber) {
            score += 500; // Very strong boost for matching house number
          }
        }
        
        // Boost if street name matches query words
        queryWords.forEach(word => {
          if (word.length > 2 && word !== queryNumber) {
            if (resultStreet.includes(word)) {
              score += 20;
            }
            if (resultCity.includes(word)) {
              score += 15;
            }
          }
        });
        
        // Penalize distant results (but less if they're in Alabama)
        if (result.distance > 0.2) { // ~22km
          if (resultState === "alabama" || resultState === "al") {
            score -= 20; // Small penalty for distant Alabama results
          } else {
            score -= 200; // Large penalty for distant non-Alabama results
          }
        }
        
        result.score = score;
      });
      
      // Sort by score (highest first), then by distance
      uniqueResults.sort((a, b) => {
        if (b.score !== a.score) {
          return b.score - a.score;
        }
        return a.distance - b.distance;
      });
      
      // Filter to prioritize Alabama results, but be more lenient for Alabama addresses
      const filtered = uniqueResults.filter((item) => {
        const isAlabama = item.state === "Alabama" || item.state === "AL";
        const isBhamArea = item.city?.toLowerCase().includes("birmingham") || 
                          item.city?.toLowerCase().includes("pleasant grove") ||
                          item.distance < 0.15; // ~17km radius
        
        // Always include Alabama results
        if (isAlabama) return true;
        
        // Include Birmingham area results
        if (isBhamArea) return true;
        
        // Exclude everything else
        return false;
      });
      
      const suggestions = filtered
        .slice(0, 5)
        .map(({ distance, city, state, housenumber, street, score, ...rest }) => rest);

      console.log(`✅ Found ${suggestions.length} suggestions from Photon (scored and filtered)`);
      console.log("📍 Suggestions:", suggestions.map(s => `${s.name} (${s.latitude.toFixed(4)}, ${s.longitude.toFixed(4)})`));
      return suggestions;
    } catch (error) {
      console.error("Error getting autocomplete suggestions from Photon:", error);
      // Fallback to expo-location if Photon fails
      try {
        const results = await Location.geocodeAsync(query.trim());
        if (results && results.length > 0) {
          return results.slice(0, 5).map((result) => ({
            latitude: result.latitude,
            longitude: result.longitude,
            name: query.trim(),
          }));
        }
      } catch (fallbackError) {
        console.error("Fallback geocoding also failed:", fallbackError);
      }
      return [];
    }
  },

  /**
   * Search for location by address/name (returns first result)
   * @param {string} query - Address or location name to search
   * @returns {Promise<{latitude: number, longitude: number, name: string} | null>}
   */
  async searchLocation(query) {
    if (!query || query.trim().length < 2) {
      return null;
    }

    const suggestions = await this.getAutocompleteSuggestions(query);
    return suggestions.length > 0 ? suggestions[0] : null;
  },

  /**
   * Validate location data
   * @param {Object} location - Location object with latitude, longitude, name
   * @returns {{valid: boolean, error?: string}}
   */
  validateLocation(location) {
    if (!location) {
      return { valid: false, error: "Location is required" };
    }

    if (!location.name || location.name.trim().length === 0) {
      return { valid: false, error: "Location name is required" };
    }

    if (location.latitude === undefined || location.latitude === null) {
      return { valid: false, error: "Latitude is required" };
    }

    if (location.longitude === undefined || location.longitude === null) {
      return { valid: false, error: "Longitude is required" };
    }

    if (isNaN(location.latitude) || isNaN(location.longitude)) {
      return { valid: false, error: "Coordinates must be valid numbers" };
    }

    // Validate latitude range (-90 to 90)
    if (location.latitude < -90 || location.latitude > 90) {
      return { valid: false, error: "Latitude must be between -90 and 90" };
    }

    // Validate longitude range (-180 to 180)
    if (location.longitude < -180 || location.longitude > 180) {
      return { valid: false, error: "Longitude must be between -180 and 180" };
    }

    return { valid: true };
  },
};
