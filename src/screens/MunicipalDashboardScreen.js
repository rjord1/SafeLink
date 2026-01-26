import React, { useMemo, useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, Alert, ActivityIndicator, Pressable } from "react-native";
import Screen from "../components/Screen";
import GradientHeader from "../components/GradientHeader";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { useReports } from "../store/ReportStore";
import { WeeklyAISummaryService } from "../services/WeeklyAISummaryService";
import { PDFService } from "../services/PDFService";

export default function MunicipalDashboardScreen() {
  const { reports } = useReports();
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [weeklySummary, setWeeklySummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [pdfGenerating, setPdfGenerating] = useState(false);

  // Get reports from last 7 days
  const reportsLastWeek = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return reports.filter(r => r.createdAt >= sevenDaysAgo);
  }, [reports]);

  // Calculate total this week
  const totalThisWeek = useMemo(() => reportsLastWeek.length, [reportsLastWeek]);

  // Get top categories (limit to 3, show all if expanded)
  const allCategories = useMemo(() => {
    const counts = reportsLastWeek.reduce((acc, r) => {
      acc[r.category] = (acc[r.category] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [reportsLastWeek]);

  const topCategories = useMemo(() => {
    return showAllCategories ? allCategories : allCategories.slice(0, 3);
  }, [allCategories, showAllCategories]);

  // Generate weekly AI summary on mount and when reports change
  useEffect(() => {
    if (reportsLastWeek.length > 0) {
      generateWeeklySummary();
    }
  }, [reportsLastWeek.length]);

  const generateWeeklySummary = async () => {
    if (reportsLastWeek.length === 0) return;
    
    setSummaryLoading(true);
    try {
      const summary = await WeeklyAISummaryService.generateWeeklySummary(reportsLastWeek);
      setWeeklySummary(summary);
    } catch (error) {
      console.error("Error generating weekly summary:", error);
      Alert.alert("Error", "Failed to generate AI summary. Please try again.");
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleReviewReports = async () => {
    if (reportsLastWeek.length === 0) {
      Alert.alert("No Reports", "No reports from the last 7 days to review.");
      return;
    }

    setPdfGenerating(true);
    try {
      Alert.alert("Generating PDF", "Creating reports PDF...");
      const pdfUri = await PDFService.generateReportsPDF(reportsLastWeek);
      await PDFService.sharePDF(pdfUri, `reports-${new Date().toISOString().split("T")[0]}.pdf`);
      Alert.alert("Success", "Reports PDF generated and ready to share!");
    } catch (error) {
      console.error("Error generating reports PDF:", error);
      Alert.alert("Error", "Failed to generate PDF. Please try again.");
    } finally {
      setPdfGenerating(false);
    }
  };

  const handleExportSummary = async () => {
    if (!weeklySummary) {
      Alert.alert("No Summary", "Please wait for the AI summary to generate.");
      return;
    }

    setPdfGenerating(true);
    try {
      Alert.alert("Generating PDF", "Creating weekly summary PDF...");
      const pdfUri = await PDFService.generateWeeklySummaryPDF(weeklySummary, reportsLastWeek);
      await PDFService.sharePDF(pdfUri, `weekly-summary-${new Date().toISOString().split("T")[0]}.pdf`);
      Alert.alert("Success", "Weekly summary PDF generated and ready to share!");
    } catch (error) {
      console.error("Error generating summary PDF:", error);
      Alert.alert("Error", "Failed to generate PDF. Please try again.");
    } finally {
      setPdfGenerating(false);
    }
  };

  return (
    <Screen>
      <GradientHeader 
        title="Safety Dashboard" 
        subtitle={`Municipal insights • ${totalThisWeek} reports this week`} 
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        {/* Weekly Stats Card */}
        <Card>
          <Text style={styles.h2}>Last 7 Days</Text>
          <View style={styles.bigRow}>
            <View>
              <Text style={styles.bigNum}>{totalThisWeek}</Text>
              <Text style={styles.bigLabel}>Total Reports This Week</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.delta}>
                {reportsLastWeek.length > 0 ? "Active" : "No Reports"}
              </Text>
              <Text style={styles.deltaLabel}>Community Engagement</Text>
            </View>
          </View>

          <View style={styles.sparkWrap}>
            {/* Simple visualization */}
            {Array.from({ length: 7 }).map((_, idx) => {
              const dayReports = reportsLastWeek.filter(r => {
                const reportDate = new Date(r.createdAt);
                const daysAgo = Math.floor((Date.now() - reportDate.getTime()) / (24 * 60 * 60 * 1000));
                return daysAgo === idx;
              }).length;
              return (
                <View 
                  key={idx} 
                  style={[styles.sparkBar, { height: 6 + (dayReports * 3) }]} 
                />
              );
            })}
          </View>
        </Card>

        {/* Categories Card */}
        <Card style={{ marginTop: spacing.lg }}>
          <View style={styles.cardHeader}>
            <Text style={styles.h2}>Reports by Category</Text>
            {allCategories.length > 3 && (
              <Pressable 
                onPress={() => setShowAllCategories(!showAllCategories)}
                style={styles.viewAllButton}
              >
                <Text style={styles.viewAllText}>
                  {showAllCategories ? "Show Less" : "View All"}
                </Text>
              </Pressable>
            )}
          </View>
          <View style={{ marginTop: spacing.md }}>
            {topCategories.length > 0 ? (
              topCategories.map(([cat, n]) => (
                <View key={cat} style={styles.catRow}>
                  <Text style={styles.catLabel}>{cat}</Text>
                  <Text style={styles.catValue}>{n}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>No reports this week</Text>
            )}
          </View>
        </Card>

        {/* AI Summary Card */}
        <Card style={{ marginTop: spacing.lg }}>
          <View style={styles.cardHeader}>
            <Text style={styles.h2}>AI Weekly Summary</Text>
            {summaryLoading && (
              <ActivityIndicator size="small" color={colors.primary} />
            )}
          </View>
          
          {summaryLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.loadingText}>Generating AI summary...</Text>
            </View>
          ) : weeklySummary ? (
            <View style={{ marginTop: spacing.md }}>
              <Text style={styles.summarySectionTitle}>Executive Summary</Text>
              <Text style={styles.aiText}>{weeklySummary.executiveSummary}</Text>

              {weeklySummary.keyInsights && weeklySummary.keyInsights.length > 0 && (
                <>
                  <Text style={[styles.summarySectionTitle, { marginTop: spacing.md }]}>Key Insights</Text>
                  {weeklySummary.keyInsights.map((insight, idx) => (
                    <View key={idx} style={styles.insightItem}>
                      <Text style={styles.bullet}>•</Text>
                      <Text style={styles.insightText}>{insight}</Text>
                    </View>
                  ))}
                </>
              )}

              {weeklySummary.communityEfforts && weeklySummary.communityEfforts.length > 0 && (
                <>
                  <Text style={[styles.summarySectionTitle, { marginTop: spacing.md }]}>Community Efforts</Text>
                  <View style={styles.effortsBox}>
                    {weeklySummary.communityEfforts.map((effort, idx) => (
                      <View key={idx} style={styles.insightItem}>
                        <Text style={styles.bullet}>✓</Text>
                        <Text style={styles.insightText}>{effort}</Text>
                      </View>
                    ))}
                  </View>
                </>
              )}

              {weeklySummary.recommendations && weeklySummary.recommendations.length > 0 && (
                <>
                  <Text style={[styles.summarySectionTitle, { marginTop: spacing.md }]}>Recommendations</Text>
                  {weeklySummary.recommendations.map((rec, idx) => (
                    <View key={idx} style={styles.insightItem}>
                      <Text style={styles.bullet}>→</Text>
                      <Text style={styles.insightText}>{rec}</Text>
                    </View>
                  ))}
                </>
              )}

              {weeklySummary.priorityAreas && weeklySummary.priorityAreas.length > 0 && (
                <>
                  <Text style={[styles.summarySectionTitle, { marginTop: spacing.md }]}>Priority Areas</Text>
                  <View style={styles.priorityBox}>
                    {weeklySummary.priorityAreas.map((area, idx) => (
                      <View key={idx} style={styles.priorityTag}>
                        <Text style={styles.priorityText}>{area}</Text>
                      </View>
                    ))}
                  </View>
                </>
              )}

              <Text style={styles.summaryFooter}>
                Generated: {new Date(weeklySummary.generatedAt).toLocaleString()}
              </Text>
            </View>
          ) : (
            <Text style={styles.emptyText}>No summary available</Text>
          )}
        </Card>

        {/* Action Buttons */}
        <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
          <PrimaryButton 
            label={pdfGenerating ? "Generating PDF..." : "Review Reports (PDF)"} 
            onPress={handleReviewReports}
            disabled={pdfGenerating || reportsLastWeek.length === 0}
            style={{ opacity: (pdfGenerating || reportsLastWeek.length === 0) ? 0.6 : 1 }}
          />
          <PrimaryButton 
            label={pdfGenerating ? "Generating PDF..." : "Export Weekly Safety Summary (PDF)"} 
            variant="neutral" 
            onPress={handleExportSummary}
            disabled={pdfGenerating || !weeklySummary}
            style={{ opacity: (pdfGenerating || !weeklySummary) ? 0.6 : 1 }}
          />
          <PrimaryButton 
            label="Send Community Update" 
            variant="accent" 
            onPress={() => Alert.alert("Coming Soon", "Community update feature coming soon!")} 
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  h2: { color: colors.text, fontSize: 16, fontWeight: "900" },
  bigRow: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "flex-end", 
    marginTop: spacing.md 
  },
  bigNum: { color: colors.text, fontSize: 34, fontWeight: "900" },
  bigLabel: { color: colors.muted, marginTop: 4, fontSize: 12 },
  delta: { color: colors.success, fontWeight: "900", fontSize: 16 },
  deltaLabel: { color: colors.muted, marginTop: 4, fontSize: 12 },
  sparkWrap: {
    marginTop: spacing.md,
    height: 70,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingVertical: spacing.sm,
  },
  sparkBar: {
    flex: 1,
    borderRadius: 4,
    backgroundColor: "rgba(106,228,255,0.35)",
    borderWidth: 1,
    borderColor: "rgba(106,228,255,0.45)",
    minHeight: 6,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  viewAllButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  viewAllText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "800",
  },
  catRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },
  catLabel: { color: colors.muted, fontWeight: "800", textTransform: "capitalize" },
  catValue: { color: colors.text, fontWeight: "900" },
  emptyText: {
    color: colors.muted,
    fontStyle: "italic",
    marginTop: spacing.sm,
  },
  loadingContainer: {
    alignItems: "center",
    padding: spacing.lg,
  },
  loadingText: {
    color: colors.muted,
    marginTop: spacing.sm,
    fontSize: 12,
  },
  aiText: { 
    color: colors.text, 
    marginTop: spacing.sm, 
    lineHeight: 20,
    fontSize: 14,
  },
  summarySectionTitle: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "800",
    marginBottom: spacing.sm,
  },
  insightItem: {
    flexDirection: "row",
    marginBottom: spacing.sm,
    alignItems: "flex-start",
  },
  bullet: {
    color: colors.primary,
    marginRight: spacing.sm,
    fontSize: 16,
    fontWeight: "bold",
  },
  insightText: {
    color: colors.text,
    flex: 1,
    lineHeight: 20,
    fontSize: 13,
  },
  effortsBox: {
    backgroundColor: "rgba(83,226,166,0.1)",
    borderLeftWidth: 3,
    borderLeftColor: colors.success,
    padding: spacing.md,
    borderRadius: 8,
    marginTop: spacing.sm,
  },
  priorityBox: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  priorityTag: {
    backgroundColor: "rgba(255,159,67,0.2)",
    borderWidth: 1,
    borderColor: "rgba(255,159,67,0.4)",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 16,
  },
  priorityText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "700",
  },
  summaryFooter: {
    color: colors.muted,
    fontSize: 11,
    marginTop: spacing.md,
    fontStyle: "italic",
  },
});
