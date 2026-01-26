/**
 * Location Repository (Supabase)
 * Handles all database operations for locations using Supabase
 */

import { supabase, TABLES } from '../../config/supabase';

export const LocationRepository = {
  /**
   * Get all locations
   */
  async getAll() {
    try {
      const { data, error } = await supabase
        .from(TABLES.LOCATIONS)
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching locations:', error);
      throw error;
    }
  },

  /**
   * Get location by ID
   */
  async getById(id) {
    try {
      const { data, error } = await supabase
        .from(TABLES.LOCATIONS)
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching location:', error);
      throw error;
    }
  },

  /**
   * Find location by coordinates (within radius)
   * Uses PostGIS if available, otherwise simple distance calculation
   */
  async findByCoordinates(latitude, longitude, radiusMeters = 100) {
    try {
      // Simple approximation: 1 degree latitude ≈ 111km
      const latDelta = radiusMeters / 111000;
      const lngDelta = radiusMeters / (111000 * Math.cos(latitude * Math.PI / 180));

      const { data, error } = await supabase
        .from(TABLES.LOCATIONS)
        .select('*')
        .gte('latitude', latitude - latDelta)
        .lte('latitude', latitude + latDelta)
        .gte('longitude', longitude - lngDelta)
        .lte('longitude', longitude + lngDelta)
        .limit(1);

      if (error) throw error;
      return data?.[0] || null;
    } catch (error) {
      console.error('Error finding location by coordinates:', error);
      throw error;
    }
  },

  /**
   * Create or update location
   */
  async createOrUpdate(location) {
    if (location.id) {
      const existing = await this.getById(location.id);
      if (existing) {
        return await this.update(location.id, location);
      }
    }

    // Try to find by coordinates if no ID
    if (location.latitude && location.longitude) {
      const existing = await this.findByCoordinates(location.latitude, location.longitude, 50);
      if (existing) {
        return await this.update(existing.id, location);
      }
    }

    return await this.create(location);
  },

  /**
   * Create a new location
   */
  async create(location) {
    try {
      const locationId = location.id || `loc_${Date.now()}`;
      const locationData = {
        id: locationId,
        name: location.name,
        address: location.address || null,
        latitude: location.latitude,
        longitude: location.longitude,
        neighborhood: location.neighborhood || null,
        city: location.city || null,
        state: location.state || null,
        zip_code: location.zipCode || null,
        risk_level: location.riskLevel || null,
        report_count: location.reportCount || 0,
        last_incident_at: location.lastIncidentAt ? new Date(location.lastIncidentAt).toISOString() : null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from(TABLES.LOCATIONS)
        .insert(locationData)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating location:', error);
      throw error;
    }
  },

  /**
   * Update location
   */
  async update(id, updates) {
    try {
      const updateData = {
        ...updates,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from(TABLES.LOCATIONS)
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating location:', error);
      throw error;
    }
  },

  /**
   * Increment report count for location
   */
  async incrementReportCount(locationId) {
    try {
      const location = await this.getById(locationId);
      return await this.update(locationId, {
        report_count: (location.report_count || 0) + 1,
        last_incident_at: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error incrementing location report count:', error);
      throw error;
    }
  },

  /**
   * Get locations by neighborhood
   */
  async getByNeighborhood(neighborhood) {
    try {
      const { data, error } = await supabase
        .from(TABLES.LOCATIONS)
        .select('*')
        .eq('neighborhood', neighborhood)
        .order('name', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching locations by neighborhood:', error);
      throw error;
    }
  },

  /**
   * Get high-risk locations
   */
  async getHighRiskLocations() {
    try {
      const { data, error } = await supabase
        .from(TABLES.LOCATIONS)
        .select('*')
        .or('risk_level.eq.high,report_count.gte.5')
        .order('report_count', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching high-risk locations:', error);
      throw error;
    }
  },
};
