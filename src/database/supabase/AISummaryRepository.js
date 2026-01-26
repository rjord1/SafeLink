/**
 * AI Summary Repository (Supabase)
 * Handles all database operations for AI-generated summaries using Supabase
 */

import { supabase, TABLES } from '../../config/supabase';

export const AISummaryRepository = {
  /**
   * Create an AI summary for a report
   */
  async create(summary) {
    try {
      const summaryId = summary.id || `ai_${Date.now()}`;
      const summaryData = {
        id: summaryId,
        report_id: summary.reportId,
        summary_text: summary.summaryText,
        keywords: summary.keywords ? JSON.stringify(summary.keywords) : null,
        sentiment: summary.sentiment || null,
        confidence_score: summary.confidenceScore || null,
        response_type: summary.responseType || null,
        response_reasoning: summary.responseReasoning || null,
        escalation_risk: summary.escalationRisk || null,
        escalation_factors: summary.escalationFactors ? JSON.stringify(summary.escalationFactors) : null,
        bias_flags: summary.biasFlags || [],
        explanation: summary.explanation || summary.responseReasoning || null,
        categorized_issues: summary.categorizedIssues ? JSON.stringify(summary.categorizedIssues) : null,
        created_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from(TABLES.AI_SUMMARIES)
        .insert(summaryData)
        .select()
        .single();

      if (error) throw error;

      // Update the report with the summary ID
      if (summary.reportId) {
        await supabase
          .from(TABLES.REPORTS)
          .update({ ai_summary_id: summaryId })
          .eq('id', summary.reportId);
      }

      return this.parseSummary(data);
    } catch (error) {
      console.error('Error creating AI summary:', error);
      throw error;
    }
  },

  /**
   * Get summary by ID
   */
  async getById(id) {
    try {
      const { data, error } = await supabase
        .from(TABLES.AI_SUMMARIES)
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data ? this.parseSummary(data) : null;
    } catch (error) {
      console.error('Error fetching AI summary:', error);
      throw error;
    }
  },

  /**
   * Get summary by report ID
   */
  async getByReportId(reportId) {
    try {
      const { data, error } = await supabase
        .from(TABLES.AI_SUMMARIES)
        .select('*')
        .eq('report_id', reportId)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data ? this.parseSummary(data) : null;
    } catch (error) {
      console.error('Error fetching AI summary by report:', error);
      throw error;
    }
  },

  /**
   * Parse summary from database (handle JSON fields)
   */
  parseSummary(row) {
    return {
      ...row,
      keywords: row.keywords ? (typeof row.keywords === 'string' ? JSON.parse(row.keywords) : row.keywords) : [],
      categorizedIssues: row.categorized_issues ? (typeof row.categorized_issues === 'string' ? JSON.parse(row.categorized_issues) : row.categorized_issues) : [],
      escalationFactors: row.escalation_factors ? (typeof row.escalation_factors === 'string' ? JSON.parse(row.escalation_factors) : row.escalation_factors) : [],
    };
  },

  /**
   * Get all summaries for analysis
   */
  async getAll(limit = 100) {
    try {
      const { data, error } = await supabase
        .from(TABLES.AI_SUMMARIES)
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return (data || []).map(row => this.parseSummary(row));
    } catch (error) {
      console.error('Error fetching AI summaries:', error);
      throw error;
    }
  },
};
