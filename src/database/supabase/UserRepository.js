/**
 * User Repository (Supabase)
 * Handles all database operations for users using Supabase
 */

import { supabase, TABLES } from '../../config/supabase';

export const UserRepository = {
  /**
   * Get all users
   */
  async getAll() {
    try {
      const { data, error } = await supabase
        .from(TABLES.USERS)
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  },

  /**
   * Get user by ID
   */
  async getById(id) {
    try {
      const { data, error } = await supabase
        .from(TABLES.USERS)
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        console.error('❌ Supabase query error:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        throw error;
      }
      return data;
    } catch (error) {
      console.error('❌ Error fetching user:', error);
      console.error('Error type:', error?.constructor?.name);
      if (error?.message?.includes('Network') || error?.message?.includes('fetch')) {
        console.error('🌐 This is a network connectivity issue. Check:');
        console.error('  1. Android emulator can reach the internet');
        console.error('  2. Supabase project is active (not paused)');
        console.error('  3. No firewall blocking connections');
      }
      throw error;
    }
  },

  /**
   * Get user by email
   */
  async getByEmail(email) {
    try {
      const { data, error } = await supabase
        .from(TABLES.USERS)
        .select('*')
        .eq('email', email)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching user by email:', error);
      throw error;
    }
  },

  /**
   * Create a new user
   */
  async create(user) {
    try {
      const userData = {
        id: user.id,
        name: user.name,
        email: user.email,
        type: user.type,
        neighborhood: user.neighborhood || null,
        department: user.department || null,
        jurisdiction: user.jurisdiction || null,
        reports_count: user.reportsCount || 0,
        updates_count: user.updatesCount || 0,
        reports_reviewed: user.reportsReviewed || 0,
        ai_reports_generated: user.aiReportsGenerated || 0,
        member_since: user.memberSince || new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from(TABLES.USERS)
        .insert(userData)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  },

  /**
   * Update user
   */
  async update(id, updates) {
    try {
      const updateData = {
        ...updates,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from(TABLES.USERS)
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  },

  /**
   * Increment user's report count
   */
  async incrementReportCount(userId) {
    try {
      const { data, error } = await supabase.rpc('increment_user_reports', {
        user_id: userId,
      });

      // If RPC doesn't exist, do manual update
      if (error && error.code === '42883') {
        const user = await this.getById(userId);
        return await this.update(userId, {
          reports_count: (user.reports_count || 0) + 1,
        });
      }

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error incrementing report count:', error);
      throw error;
    }
  },

  /**
   * Increment user's update count
   */
  async incrementUpdateCount(userId) {
    try {
      const user = await this.getById(userId);
      return await this.update(userId, {
        updates_count: (user.updates_count || 0) + 1,
      });
    } catch (error) {
      console.error('Error incrementing update count:', error);
      throw error;
    }
  },
};
