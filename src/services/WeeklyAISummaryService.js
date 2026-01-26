/**
 * Weekly AI Summary Service
 * Generates comprehensive AI summaries for reports from the last 7 days
 * Highlights important details and community efforts
 */

import { callOpenAI } from "../config/openai";

export const WeeklyAISummaryService = {
  /**
   * Generate weekly AI summary for reports from the last 7 days
   * @param {Array} reports - Array of reports from the last week
   * @returns {Promise<Object>} - AI summary with insights and recommendations
   */
  async generateWeeklySummary(reports) {
    if (!reports || reports.length === 0) {
      return {
        summary: "No reports submitted in the last 7 days.",
        keyInsights: [],
        communityEfforts: [],
        recommendations: [],
        reportCount: 0,
        generatedAt: new Date().toISOString(),
      };
    }

    try {
      // Group reports by community/neighborhood
      const reportsByCommunity = reports.reduce((acc, report) => {
        const community = report.locationName?.split(",")[0] || "Unknown";
        if (!acc[community]) {
          acc[community] = [];
        }
        acc[community].push(report);
        return acc;
      }, {});

      // Count by category and severity
      const categoryCounts = reports.reduce((acc, r) => {
        acc[r.category] = (acc[r.category] || 0) + 1;
        return acc;
      }, {});

      const severityCounts = reports.reduce((acc, r) => {
        acc[r.severity] = (acc[r.severity] || 0) + 1;
        return acc;
      }, {});

      // Build prompt for OpenAI
      const prompt = `You are an AI assistant for a municipal safety dashboard. Generate a comprehensive weekly summary of community safety reports.

**Reports from Last 7 Days:**
Total Reports: ${reports.length}

**By Category:**
${Object.entries(categoryCounts).map(([cat, count]) => `- ${cat}: ${count}`).join("\n")}

**By Severity:**
${Object.entries(severityCounts).map(([sev, count]) => `- ${sev}: ${count}`).join("\n")}

**Reports by Community:**
${Object.entries(reportsByCommunity).map(([community, commReports]) => 
  `- ${community}: ${commReports.length} reports\n  ${commReports.slice(0, 3).map(r => `  • ${r.title} (${r.severity})`).join("\n")}`
).join("\n")}

**Sample Reports:**
${reports.slice(0, 5).map((r, i) => {
  const desc = r.description || "No description";
  const descText = desc.length > 200 ? desc.substring(0, 200) + "..." : desc;
  return `${i + 1}. ${r.title || "Untitled"}\n   Category: ${r.category || "unknown"}\n   Severity: ${r.severity || "low"}\n   Location: ${r.locationName || "Unknown location"}\n   Description: ${descText}`;
}).join("\n\n")}

Generate a comprehensive weekly summary that includes:

1. **Executive Summary** (2-3 sentences): Overall trends and key patterns from the week
2. **Key Insights** (3-5 bullet points): Important patterns, trends, or concerns
3. **Community Efforts** (2-3 bullet points): Positive community actions, resolved issues, or collaborative efforts
4. **Recommendations** (3-5 bullet points): Actionable recommendations for municipal response and community engagement
5. **Priority Areas**: Which communities or categories need immediate attention

Format your response as JSON:
{
  "executiveSummary": "Brief 2-3 sentence overview",
  "keyInsights": ["insight 1", "insight 2", ...],
  "communityEfforts": ["effort 1", "effort 2", ...],
  "recommendations": ["recommendation 1", "recommendation 2", ...],
  "priorityAreas": ["area 1", "area 2", ...],
  "reportHighlights": [
    {
      "title": "Report title",
      "community": "Community name",
      "significance": "Why this is important"
    }
  ]
}

Focus on:
- Prevention and community-centered responses
- Highlighting positive community actions
- Actionable recommendations for municipal staff
- Identifying patterns that need attention
- Avoiding bias and focusing on facts`;

      const response = await callOpenAI([
        {
          role: "system",
          content: "You are a municipal safety analyst focused on community-centered, prevention-focused responses. Generate clear, actionable weekly summaries.",
        },
        {
          role: "user",
          content: prompt,
        },
      ]);

      let summaryData;
      try {
        // Try to parse JSON from response
        const jsonMatch = response.content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          summaryData = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error("No JSON found in response");
        }
      } catch (parseError) {
        // Fallback: create structured summary from text
        const content = response.content || "";
        summaryData = {
          executiveSummary: content.length > 0 ? content.substring(0, 300) : "Summary generation in progress.",
          keyInsights: [
            `Total of ${reports.length} reports submitted this week`,
            `Most common category: ${Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A"}`,
            `Communities with most activity: ${Object.entries(reportsByCommunity).sort((a, b) => b[1].length - a[1].length).slice(0, 2).map(([c]) => c).join(", ")}`,
          ],
          communityEfforts: [
            "Community members actively reporting concerns",
            "Collaborative approach to neighborhood safety",
          ],
          recommendations: [
            "Continue monitoring high-activity areas",
            "Engage with communities showing increased reporting",
            "Review patterns for prevention opportunities",
          ],
          priorityAreas: Object.entries(reportsByCommunity).sort((a, b) => b[1].length - a[1].length).slice(0, 3).map(([c]) => c),
        };
      }

      return {
        ...summaryData,
        reportCount: reports.length,
        generatedAt: new Date().toISOString(),
        dateRange: {
          start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          end: new Date().toISOString(),
        },
      };
    } catch (error) {
      console.error("Error generating weekly AI summary:", error);
      
      // Fallback summary
      return {
        executiveSummary: `This week saw ${reports.length} community safety reports. The most common issues were ${Object.entries(reports.reduce((acc, r) => { acc[r.category] = (acc[r.category] || 0) + 1; return acc; }, {})).sort((a, b) => b[1] - a[1])[0]?.[0] || "various concerns"}.`,
        keyInsights: [
          `Total reports: ${reports.length}`,
          `Reports span ${new Set(reports.map(r => r.locationName?.split(",")[0])).size} communities`,
        ],
        communityEfforts: [
          "Active community engagement through reporting",
        ],
        recommendations: [
          "Review high-frequency categories for prevention opportunities",
          "Engage with communities showing active reporting",
        ],
        priorityAreas: [],
        reportCount: reports.length,
        generatedAt: new Date().toISOString(),
        error: error.message,
      };
    }
  },
};
