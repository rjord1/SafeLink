/**
 * AI Test Service - Standalone AI testing without database
 * Use this for demos when database is not available
 */

import { callOpenAI } from "../config/openai";

export const AITestService = {
  /**
   * Test AI analysis with a report object (no database needed)
   * Perfect for demos!
   */
  async testAIAnalysis(report) {
    try {
      console.log("🤖 Starting AI analysis test...");
      console.log("📝 Report:", report.title);
      
      const analysis = await this.analyzeReportWithGPT(report);
      
      console.log("✅ AI Analysis Complete!");
      console.log("📊 Summary:", analysis.summary);
      console.log("🏷️  Response Type:", analysis.responseType);
      console.log("⚠️  Escalation Risk:", analysis.escalationRisk);
      console.log("📂 Suggested Category:", analysis.aiSuggestedCategory);
      
      return analysis;
    } catch (error) {
      console.error("❌ AI Test Error:", error);
      console.log("🔄 Using keyword-based fallback categorization...");
      // Return fallback analysis (analyzeReportWithGPT already handles this, but double-check)
      const fallback = this.getFallbackAnalysis(report);
      console.log("✅ Fallback category:", fallback.aiSuggestedCategory);
      return fallback;
    }
  },

  /**
   * Analyze report using GPT API (standalone version)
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
Location: ${report.locationName || 'Unknown'}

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
      "type": "issue_type (must be one of: suspicious_activity, vandalism, noise_complaint, traffic_safety, infrastructure, vehicle_related, or other)",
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
        temperature: 0.3,
        max_tokens: 500,
      });

      // Parse JSON response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Invalid JSON response from GPT');
      }

      const analysis = JSON.parse(jsonMatch[0]);

      // Extract AI-suggested category from categorizedIssues
      // Use the highest confidence issue type as the suggested category
      let aiSuggestedCategory = report.category; // Default to user-selected
      if (Array.isArray(analysis.categorizedIssues) && analysis.categorizedIssues.length > 0) {
        // Sort by confidence and get the highest
        const topIssue = analysis.categorizedIssues
          .sort((a, b) => (b.confidence || 0) - (a.confidence || 0))[0];
        if (topIssue && topIssue.type) {
          // Map AI issue types to app categories
          const categoryMap = {
            'suspicious_activity': 'suspicious',
            'suspicious': 'suspicious',
            'vandalism': 'vandalism',
            'noise_complaint': 'noise',
            'noise': 'noise',
            'traffic_safety': 'traffic',
            'traffic': 'traffic',
            'infrastructure': 'traffic',
            'vehicle_related': 'suspicious',
            'other': 'other',
          };
          aiSuggestedCategory = categoryMap[topIssue.type.toLowerCase()] || report.category;
        }
      }

      // Validate and set defaults
      return {
        summary: analysis.summary || 'No summary available',
        keywords: Array.isArray(analysis.keywords) ? analysis.keywords.slice(0, 5) : [],
        sentiment: analysis.sentiment || 'neutral',
        confidence: Math.min(Math.max(analysis.confidence || 0.8, 0), 1),
        responseType: analysis.responseType || 'city_services',
        responseReasoning: analysis.responseReasoning || 'Standard community response',
        escalationRisk: analysis.escalationRisk || 'low',
        escalationFactors: Array.isArray(analysis.escalationFactors) ? analysis.escalationFactors : [],
        categorizedIssues: Array.isArray(analysis.categorizedIssues) ? analysis.categorizedIssues : [],
        biasFlags: Array.isArray(analysis.biasFlags) ? analysis.biasFlags : [],
        aiSuggestedCategory, // Add AI-suggested category
      };
    } catch (error) {
      console.error('Error calling GPT API:', error);
      
      // Check if it's a quota/billing error
      if (error.message && error.message.includes('quota')) {
        console.warn('⚠️ OpenAI quota exceeded - using keyword-based fallback categorization');
        // Return fallback analysis instead of throwing
        return this.getFallbackAnalysis(report);
      }
      
      // For other errors, still use fallback
      console.warn('⚠️ AI analysis failed - using keyword-based fallback categorization');
      return this.getFallbackAnalysis(report);
    }
  },

  /**
   * Fallback analysis if GPT fails - uses keyword matching to categorize
   */
  getFallbackAnalysis(report) {
    // Try to categorize based on description keywords
    const description = (report.description || '').toLowerCase();
    let suggestedCategory = report.category; // Default to user-selected
    
    // Keyword-based categorization (fallback when AI unavailable)
    if (description.includes('noise') || description.includes('loud') || description.includes('music') || 
        description.includes('sound') || description.includes('disturbance') || description.includes('party')) {
      suggestedCategory = 'noise';
    } else if (description.includes('vandalism') || description.includes('graffiti') || 
               description.includes('spray') || description.includes('damage') || description.includes('broken')) {
      suggestedCategory = 'vandalism';
    } else if (description.includes('suspicious') || description.includes('vehicle') || 
               description.includes('car') || description.includes('van') || description.includes('strange') ||
               description.includes('unusual') || description.includes('watching')) {
      suggestedCategory = 'suspicious';
    } else if (description.includes('traffic') || description.includes('road') || 
               description.includes('street') || description.includes('light') || 
               description.includes('lamp') || description.includes('infrastructure') ||
               description.includes('pothole') || description.includes('sign')) {
      suggestedCategory = 'traffic';
    }
    // If none match, keep user-selected category
    
    return {
      summary: `Report about ${suggestedCategory} with ${report.severity} severity at ${report.locationName || 'unknown location'}.`,
      keywords: this.extractKeywords(report.description),
      sentiment: this.analyzeSentiment(report.description),
      confidence: 0.6, // Lower confidence for fallback
      responseType: 'city_services',
      responseReasoning: 'Standard community response based on keyword analysis (AI unavailable)',
      escalationRisk: report.severity === 'high' ? 'medium' : 'low',
      escalationFactors: [],
      categorizedIssues: [{ type: suggestedCategory, confidence: 0.6 }],
      biasFlags: [],
      aiSuggestedCategory: suggestedCategory, // Use keyword-based category
    };
  },

  extractKeywords(text) {
    const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by']);
    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 3 && !stopWords.has(word));
    
    const wordCount = {};
    words.forEach(word => {
      wordCount[word] = (wordCount[word] || 0) + 1;
    });
    
    return Object.entries(wordCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([word]) => word);
  },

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
};
