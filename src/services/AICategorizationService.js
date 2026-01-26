/**
 * AI Categorization Service
 * Provides functions for AI-powered report summarization and neighborhood issue categorization
 * Uses OpenAI GPT API for intelligent analysis
 */

import { ReportRepository } from "../database/supabase/ReportRepository";
import { AISummaryRepository } from "../database/supabase/AISummaryRepository";
import { NeighborhoodIssueRepository } from "../database/supabase/NeighborhoodIssueRepository";
import { callOpenAI } from "../config/openai";

export const AICategorizationService = {
  /**
   * Generate AI summary for a report using GPT
   */
  async generateSummary(reportId) {
    try {
      const report = await ReportRepository.getById(reportId);
      if (!report) {
        throw new Error("Report not found");
      }

      // Use GPT to analyze the report
      const analysis = await this.analyzeReportWithGPT(report);

      // Save AI summary with enhanced fields
      const summary = await AISummaryRepository.create({
        reportId: report.id,
        summaryText: analysis.summary,
        keywords: analysis.keywords,
        sentiment: analysis.sentiment,
        confidenceScore: analysis.confidence,
        responseType: analysis.responseType,
        responseReasoning: analysis.responseReasoning,
        escalationRisk: analysis.escalationRisk,
        escalationFactors: analysis.escalationFactors,
        biasFlags: analysis.biasFlags,
        categorizedIssues: analysis.categorizedIssues,
      });

      // Update report with response type and escalation risk
      await ReportRepository.update(report.id, {
        response_type: analysis.responseType,
        escalation_risk: analysis.escalationRisk,
        dispatch_recommendation: {
          reasoning: analysis.responseReasoning,
          escalationFactors: analysis.escalationFactors,
          confidence: analysis.confidence,
        },
        bias_audit_flags: analysis.biasFlags,
      });

      return summary;
    } catch (error) {
      console.error("Error generating AI summary:", error);
      throw error;
    }
  },

  /**
   * Analyze report using GPT API
   * Aligned with CivicShield AI vision: prevention-focused, ethical, community-centered
   */
  async analyzeReportWithGPT(report) {
    const prompt = `You are an AI assistant for a community safety platform focused on prevention and appropriate response routing, not predictive policing or surveillance.

Analyze the following safety report with these principles:
1. Focus on prevention and appropriate response, not punishment
2. Consider community context and avoid bias
3. Recommend the RIGHT responder (not always police)
4. Assess escalation risk for prevention, not prediction

Report Title: ${report.title}
Category: ${report.category}
Severity: ${report.severity}
Description: ${report.description}
Location: ${report.location_name || 'Unknown'}

Provide a JSON response with this structure:
{
  "summary": "A concise 2-3 sentence summary focusing on the incident and appropriate response",
  "keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"],
  "sentiment": "positive" | "neutral" | "negative",
  "confidence": 0.0-1.0,
  "responseType": "police" | "crisis_team" | "mediator" | "outreach" | "city_services" | "community_response",
  "responseReasoning": "Brief explanation of why this response type is appropriate",
  "escalationRisk": "low" | "medium" | "high",
  "escalationFactors": ["factor1", "factor2"],
  "categorizedIssues": [
    {
      "type": "issue_type",
      "subcategory": "optional_subcategory",
      "confidence": 0.0-1.0
    }
  ],
  "biasFlags": ["any potential bias concerns, or empty array if none"]
}

Response Type Guidelines:
- "police": Only for violent crime or imminent threats
- "crisis_team": Mental health crises, substance abuse, welfare checks
- "mediator": Youth disputes, community conflicts, noise complaints
- "outreach": Homelessness, social services needed
- "city_services": Infrastructure, traffic, non-emergency issues
- "community_response": Minor issues that community can handle

Escalation Risk Guidelines:
- "low": Stable situation, unlikely to worsen
- "medium": Some risk factors present, monitor
- "high": Multiple risk factors, needs immediate attention

IMPORTANT: 
- Avoid racial, economic, or neighborhood bias
- Focus on incident characteristics, not assumptions about people
- Prioritize prevention and appropriate resource allocation
- Be transparent about reasoning`;

    try {
      const response = await callOpenAI([
        {
          role: 'system',
          content: 'You are an AI assistant that analyzes community safety reports. Always respond with valid JSON only, no additional text.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ], {
        temperature: 0.3, // Lower temperature for more consistent analysis
        max_tokens: 500,
      });

      // Parse JSON response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Invalid JSON response from GPT');
      }

      const analysis = JSON.parse(jsonMatch[0]);

      // Validate and set defaults
      return {
        summary: analysis.summary || 'No summary available',
        keywords: Array.isArray(analysis.keywords) ? analysis.keywords.slice(0, 5) : [],
        sentiment: analysis.sentiment || 'neutral',
        confidence: Math.min(Math.max(analysis.confidence || 0.8, 0), 1),
        responseType: analysis.responseType || 'city_services', // Default to least invasive
        responseReasoning: analysis.responseReasoning || 'Standard community response',
        escalationRisk: analysis.escalationRisk || 'low',
        escalationFactors: Array.isArray(analysis.escalationFactors) ? analysis.escalationFactors : [],
        categorizedIssues: Array.isArray(analysis.categorizedIssues) ? analysis.categorizedIssues : [],
        biasFlags: Array.isArray(analysis.biasFlags) ? analysis.biasFlags : [],
      };
    } catch (error) {
      console.error('Error calling GPT API:', error);
      // Fallback to basic analysis if GPT fails
      return {
        summary: `Report about ${report.category} with ${report.severity} severity at ${report.location_name || 'unknown location'}.`,
        keywords: this.extractKeywords(report.description),
        sentiment: this.analyzeSentiment(report.description),
        confidence: 0.5,
        categorizedIssues: this.categorizeIssues(report.description, report.category),
      };
    }
  },

  /**
   * Extract keywords from text (simple implementation)
   * In production, use NLP libraries or AI services
   */
  extractKeywords(text) {
    const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'was', 'are', 'were', 'been', 'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those']);
    
    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 3 && !stopWords.has(word));

    // Count word frequency
    const wordCount = {};
    words.forEach(word => {
      wordCount[word] = (wordCount[word] || 0) + 1;
    });

    // Return top 5 keywords
    return Object.entries(wordCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([word]) => word);
  },

  /**
   * Analyze sentiment (simple rule-based)
   * In production, use sentiment analysis ML models
   */
  analyzeSentiment(text) {
    const negativeWords = ['bad', 'dangerous', 'suspicious', 'broken', 'damaged', 'vandalism', 'theft', 'crime'];
    const positiveWords = ['good', 'safe', 'fixed', 'resolved', 'improved', 'helpful'];
    
    const lowerText = text.toLowerCase();
    const negativeCount = negativeWords.filter(word => lowerText.includes(word)).length;
    const positiveCount = positiveWords.filter(word => lowerText.includes(word)).length;

    if (negativeCount > positiveCount) return 'negative';
    if (positiveCount > negativeCount) return 'positive';
    return 'neutral';
  },

  /**
   * Categorize issues from description
   * In production, use NLP classification models
   */
  categorizeIssues(description, category) {
    const issues = [];
    const lowerDesc = description.toLowerCase();

    // Pattern matching for common issues
    if (lowerDesc.includes('vehicle') || lowerDesc.includes('car') || lowerDesc.includes('van')) {
      issues.push({ type: 'vehicle_related', confidence: 0.8 });
    }
    if (lowerDesc.includes('light') || lowerDesc.includes('lamp') || lowerDesc.includes('streetlight')) {
      issues.push({ type: 'infrastructure', subcategory: 'lighting', confidence: 0.9 });
    }
    if (lowerDesc.includes('graffiti') || lowerDesc.includes('vandalism') || lowerDesc.includes('spray')) {
      issues.push({ type: 'vandalism', confidence: 0.95 });
    }
    if (lowerDesc.includes('noise') || lowerDesc.includes('loud') || lowerDesc.includes('disturbance')) {
      issues.push({ type: 'noise_complaint', confidence: 0.85 });
    }
    if (lowerDesc.includes('traffic') || lowerDesc.includes('road') || lowerDesc.includes('street')) {
      issues.push({ type: 'traffic_safety', confidence: 0.8 });
    }

    // Add category-based issue
    issues.push({
      type: category,
      confidence: 0.9,
    });

    return issues;
  },

  /**
   * Generate summary text using GPT
   * (Now handled in analyzeReportWithGPT, but kept for backward compatibility)
   */
  async generateSummaryText(report, keywords, categorizedIssues) {
    const prompt = `Create a concise 2-3 sentence summary of this safety report:

Title: ${report.title}
Category: ${report.category}
Severity: ${report.severity}
Description: ${report.description}
Location: ${report.location_name || 'Unknown'}

Focus on the key safety concern and location.`;

    try {
      return await callOpenAI([
        {
          role: 'system',
          content: 'You are an AI assistant that creates concise summaries of safety reports.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ], {
        temperature: 0.5,
        max_tokens: 150,
      });
    } catch (error) {
      console.error('Error generating summary text:', error);
      const issueTypes = categorizedIssues.map(issue => issue.type).join(', ');
      return `Report categorized as ${report.category} with ${report.severity} severity. Key issues: ${issueTypes}. Location: ${report.location_name || 'Unknown'}.`;
    }
  },

  /**
   * Analyze neighborhood trends
   * Aggregates data for neighborhood-level insights
   */
  async analyzeNeighborhoodTrends(neighborhood) {
    try {
      const issues = await NeighborhoodIssueRepository.getByNeighborhood(neighborhood);
      
      const trends = {
        totalIssues: issues.length,
        byCategory: {},
        bySeverity: { low: 0, medium: 0, high: 0 },
        trending: issues.filter(i => i.trend === 'increasing'),
        mostReported: issues.sort((a, b) => b.report_count - a.report_count).slice(0, 5),
      };

      issues.forEach(issue => {
        // Count by category
        trends.byCategory[issue.category] = (trends.byCategory[issue.category] || 0) + 1;
        
        // Count by severity
        if (issue.severity) {
          trends.bySeverity[issue.severity] = (trends.bySeverity[issue.severity] || 0) + 1;
        }
      });

      return trends;
    } catch (error) {
      console.error("Error analyzing neighborhood trends:", error);
      throw error;
    }
  },

  /**
   * Batch process reports for AI summarization
   */
  async processReportsForAI(limit = 50) {
    try {
      const reports = await ReportRepository.getForAISummary(limit);
      const summaries = [];

      for (const report of reports) {
        try {
          const summary = await this.generateSummary(report.id);
          summaries.push(summary);
        } catch (error) {
          console.error(`Error processing report ${report.id}:`, error);
        }
      }

      return summaries;
    } catch (error) {
      console.error("Error batch processing reports:", error);
      throw error;
    }
  },
};
