/**
 * Report Repository (Supabase)
 * Handles all database operations for reports using Supabase
 */

import { supabase, TABLES } from '../../config/supabase';

export const ReportRepository = {
  /**
   * Get all reports, optionally filtered
   */
  async getAll(filters = {}) {
    try {
      let query = supabase
        .from(TABLES.REPORTS)
        .select('*')
        .order('created_at', { ascending: false });

      if (filters.category) {
        query = query.eq('category', filters.category);
      }

      if (filters.severity) {
        query = query.eq('severity', filters.severity);
      }

      if (filters.type) {
        query = query.eq('type', filters.type);
      }

      if (filters.userId) {
        query = query.eq('user_id', filters.userId);
      }

      if (filters.locationId) {
        query = query.eq('location_id', filters.locationId);
      }

      if (filters.limit) {
        query = query.limit(filters.limit);
      }

      const { data, error } = await query;

      if (error) {
        console.error('❌ Supabase query error:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        console.error('Error details:', error.details);
        throw error;
      }
      return data || [];
    } catch (error) {
      console.error('❌ Error fetching reports:', error);
      console.error('Error type:', error?.constructor?.name);
      console.error('Error stack:', error?.stack);
      throw error;
    }
  },

  /**
   * Get a single report by ID
   */
  async getById(id) {
    try {
      const { data, error } = await supabase
        .from(TABLES.REPORTS)
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching report:', error);
      throw error;
    }
  },

  /**
   * Create a new report
   */
  async create(report) {
    try {
      const reportData = {
        id: report.id,
        user_id: report.userId || null,
        type: report.type,
        title: report.title,
        description: report.description,
        category: report.category,
        severity: report.severity,
        location_id: report.locationId || null,
        location_name: report.locationName || null,
        latitude: report.latitude || null,
        longitude: report.longitude || null,
        is_anonymous: report.isAnonymous || false,
        photo_url: report.photoUrl || null,
        status: report.status || 'pending',
        response_type: report.responseType || null,
        escalation_risk: report.escalationRisk || null,
        dispatch_recommendation: report.dispatchRecommendation ? JSON.stringify(report.dispatchRecommendation) : null,
        bias_audit_flags: report.biasAuditFlags || [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from(TABLES.REPORTS)
        .insert(reportData)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating report:', error);
      throw error;
    }
  },

  /**
   * Update a report
   */
  async update(id, updates) {
    try {
      const updateData = {
        ...updates,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from(TABLES.REPORTS)
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating report:', error);
      throw error;
    }
  },

  /**
   * Delete a report
   */
  async delete(id) {
    try {
      const { error } = await supabase
        .from(TABLES.REPORTS)
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting report:', error);
      throw error;
    }
  },

  /**
   * Get reports by category
   */
  async getByCategory(category) {
    return this.getAll({ category });
  },

  /**
   * Get reports by location
   */
  async getByLocation(locationId) {
    return this.getAll({ locationId });
  },

  /**
   * Get reports for AI summary generation (recent, uncategorized)
   */
  async getForAISummary(limit = 50) {
    try {
      const { data, error } = await supabase
        .from(TABLES.REPORTS)
        .select('*')
        .is('ai_summary_id', null)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching reports for AI:', error);
      throw error;
    }
  },

  /**
   * Get report statistics
   */
  async getStatistics() {
    try {
      const { data, error } = await supabase
        .from(TABLES.REPORTS)
        .select('type, severity');

      if (error) throw error;

      const stats = {
        total: data.length,
        concerns: data.filter(r => r.type === 'concern').length,
        updates: data.filter(r => r.type === 'update').length,
        high_severity: data.filter(r => r.severity === 'high').length,
        medium_severity: data.filter(r => r.severity === 'medium').length,
        low_severity: data.filter(r => r.severity === 'low').length,
      };

      return stats;
    } catch (error) {
      console.error('Error fetching statistics:', error);
      throw error;
    }
  },
};
