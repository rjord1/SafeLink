/**
 * Neighborhood Issue Repository (Supabase)
 * Handles categorization and tracking of neighborhood issues using Supabase
 */

import { supabase, TABLES } from '../../config/supabase';

export const NeighborhoodIssueRepository = {
  /**
   * Create or update a neighborhood issue
   */
  async createOrUpdate(issue) {
    const existing = await this.findByNeighborhoodAndCategory(
      issue.neighborhood,
      issue.category,
      issue.issueType
    );

    if (existing) {
      return await this.update(existing.id, {
        report_count: (existing.report_count || 0) + 1,
        last_reported_at: new Date().toISOString(),
      });
    } else {
      return await this.create(issue);
    }
  },

  /**
   * Find issue by neighborhood, category, and type
   */
  async findByNeighborhoodAndCategory(neighborhood, category, issueType) {
    try {
      const { data, error } = await supabase
        .from(TABLES.NEIGHBORHOOD_ISSUES)
        .select('*')
        .eq('neighborhood', neighborhood)
        .eq('category', category)
        .eq('issue_type', issueType)
        .single();

      if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows returned
      return data || null;
    } catch (error) {
      console.error('Error finding neighborhood issue:', error);
      return null;
    }
  },

  /**
   * Create a new neighborhood issue
   */
  async create(issue) {
    try {
      const issueId = issue.id || `issue_${Date.now()}`;
      const now = new Date().toISOString();

      const issueData = {
        id: issueId,
        neighborhood: issue.neighborhood,
        category: issue.category,
        issue_type: issue.issueType,
        description: issue.description || null,
        severity: issue.severity || 'medium',
        report_count: 1,
        first_reported_at: now,
        last_reported_at: now,
        trend: issue.trend || 'stable',
        created_at: now,
        updated_at: now,
      };

      const { data, error } = await supabase
        .from(TABLES.NEIGHBORHOOD_ISSUES)
        .insert(issueData)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating neighborhood issue:', error);
      throw error;
    }
  },

  /**
   * Update neighborhood issue
   */
  async update(id, updates) {
    try {
      const updateData = {
        ...updates,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from(TABLES.NEIGHBORHOOD_ISSUES)
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating neighborhood issue:', error);
      throw error;
    }
  },

  /**
   * Get issue by ID
   */
  async getById(id) {
    try {
      const { data, error } = await supabase
        .from(TABLES.NEIGHBORHOOD_ISSUES)
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching neighborhood issue:', error);
      throw error;
    }
  },

  /**
   * Get all issues for a neighborhood
   */
  async getByNeighborhood(neighborhood) {
    try {
      const { data, error } = await supabase
        .from(TABLES.NEIGHBORHOOD_ISSUES)
        .select('*')
        .eq('neighborhood', neighborhood)
        .order('report_count', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching neighborhood issues:', error);
      throw error;
    }
  },

  /**
   * Get issues by category
   */
  async getByCategory(category) {
    try {
      const { data, error } = await supabase
        .from(TABLES.NEIGHBORHOOD_ISSUES)
        .select('*')
        .eq('category', category)
        .order('report_count', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching issues by category:', error);
      throw error;
    }
  },

  /**
   * Get trending issues (increasing trend)
   */
  async getTrendingIssues(limit = 10) {
    try {
      const { data, error } = await supabase
        .from(TABLES.NEIGHBORHOOD_ISSUES)
        .select('*')
        .eq('trend', 'increasing')
        .order('report_count', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching trending issues:', error);
      throw error;
    }
  },
};
