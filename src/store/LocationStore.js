/**
 * Location Store
 * Manages location data and provides location-related operations
 */

import React, { createContext, useContext, useMemo, useState, useEffect } from "react";
import { LocationRepository } from "../database/supabase/LocationRepository";

const LocationContext = createContext(null);

export function LocationProvider({ children }) {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLocations();
  }, []);

  const loadLocations = async () => {
    try {
      console.log("📥 Loading locations from database...");
      
      // Add timeout to prevent hanging (increased to 30 seconds for slower connections)
      console.log("⏱️  Starting locations query (timeout: 30 seconds)...");
      const startTime = Date.now();
      const locationsPromise = LocationRepository.getAll();
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Locations query timeout after 30 seconds")), 30000)
      );
      
      const dbLocations = await Promise.race([locationsPromise, timeoutPromise]);
      const duration = Date.now() - startTime;
      console.log(`✅ Loaded ${dbLocations.length} locations from database (took ${duration}ms)`);
      console.log(`📍 Location IDs:`, dbLocations.map(l => l.id).join(', '));
      setLocations(dbLocations);
    } catch (error) {
      console.error("❌ Error loading locations:", error.message);
      // Set empty array as fallback
      setLocations([]);
    } finally {
      setLoading(false);
    }
  };

  const getLocationByCoordinates = async (latitude, longitude, radiusMeters = 100) => {
    try {
      return await LocationRepository.findByCoordinates(latitude, longitude, radiusMeters);
    } catch (error) {
      console.error("Error finding location:", error);
      return null;
    }
  };

  const createOrUpdateLocation = async (locationData) => {
    try {
      const location = await LocationRepository.createOrUpdate(locationData);
      await loadLocations(); // Refresh list
      return location;
    } catch (error) {
      console.error("Error creating/updating location:", error);
      throw error;
    }
  };

  const getHighRiskLocations = async () => {
    try {
      return await LocationRepository.getHighRiskLocations();
    } catch (error) {
      console.error("Error getting high-risk locations:", error);
      return [];
    }
  };

  const getLocationsByNeighborhood = async (neighborhood) => {
    try {
      return await LocationRepository.getByNeighborhood(neighborhood);
    } catch (error) {
      console.error("Error getting locations by neighborhood:", error);
      return [];
    }
  };

  const value = useMemo(
    () => ({
      locations,
      loading,
      loadLocations,
      getLocationByCoordinates,
      createOrUpdateLocation,
      getHighRiskLocations,
      getLocationsByNeighborhood,
    }),
    [locations, loading]
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useLocations() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error("useLocations must be used inside LocationProvider");
  return ctx;
}
