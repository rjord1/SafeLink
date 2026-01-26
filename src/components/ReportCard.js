import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, Modal, ActivityIndicator, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Card from "./Card";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { AITestService } from "../services/AITestService";

function timeAgo(ts) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / (1000 * 60));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function badgeColor(category) {
  switch (category) {
    case "suspicious":
      return "rgba(255,92,122,0.25)";
    case "vandalism":
      return "rgba(255,159,67,0.25)";
    case "noise":
      return "rgba(106,228,255,0.18)";
    case "traffic":
      return "rgba(83,226,166,0.18)";
    default:
      return "rgba(255,255,255,0.10)";
  }
}

export default function ReportCard({ report, isMunicipal = false }) {
  const [showAIModal, setShowAIModal] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(report.aiAnalysis);
  const [generatingAI, setGeneratingAI] = useState(false);

  const handleAIAnalysis = async () => {
    // If AI analysis already exists, just show it
    if (aiAnalysis) {
      setShowAIModal(true);
      return;
    }

    // Generate AI analysis
    setGeneratingAI(true);
    try {
      const analysis = await AITestService.testAIAnalysis(report);
      setAiAnalysis(analysis);
      setShowAIModal(true);
    } catch (error) {
      console.error("Error generating AI analysis:", error);
      Alert.alert(
        "AI Analysis Error",
        "Failed to generate AI analysis. Please try again.",
        [{ text: "OK" }]
      );
    } finally {
      setGeneratingAI(false);
    }
  };

  return (
    <>
      <Card style={{ marginBottom: spacing.md }}>
        <View style={styles.row}>
          <Text style={styles.title}>{report.title}</Text>
          <Text style={styles.meta}>{timeAgo(report.createdAt)}</Text>
        </View>

        <Text style={styles.desc} numberOfLines={3}>
          {report.description}
        </Text>

        <View style={styles.cardFooter}>
          <View style={[styles.badge, { backgroundColor: badgeColor(report.category) }]}>
            <Text style={styles.badgeText}>{report.category.toUpperCase()}</Text>
            {aiAnalysis && (
              <>
                <Text style={styles.badgeText}>•</Text>
                <Pressable onPress={() => setShowAIModal(true)}>
                  <Text style={[styles.badgeText, styles.aiBadge]}>AI</Text>
                </Pressable>
              </>
            )}
            <Text style={styles.badgeText}>•</Text>
            <Text style={styles.badgeText}>{report.severity.toUpperCase()}</Text>
            {report.isAnonymous ? (
              <>
                <Text style={styles.badgeText}>•</Text>
                <Text style={styles.badgeText}>ANON</Text>
              </>
            ) : null}
          </View>

          {/* AI Button for Municipal Users */}
          {isMunicipal && (
            <Pressable
              onPress={handleAIAnalysis}
              style={[styles.aiButton, generatingAI && styles.aiButtonDisabled]}
              disabled={generatingAI}
            >
              {generatingAI ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Ionicons name="sparkles" size={18} color={colors.primary} />
              )}
              <Text style={styles.aiButtonText}>
                {aiAnalysis ? "View AI" : "Generate AI"}
              </Text>
            </Pressable>
          )}
        </View>

        <Text style={styles.loc}>📍 {report.locationName}</Text>
      </Card>

      {/* AI Analysis Modal */}
      <Modal
        visible={showAIModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAIModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>AI Analysis</Text>
              <Pressable onPress={() => setShowAIModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </Pressable>
            </View>

            {aiAnalysis ? (
              <View style={styles.aiContent}>
                {aiAnalysis.summary && (
                  <>
                    <Text style={styles.aiSectionTitle}>Summary</Text>
                    <Text style={styles.aiText}>{aiAnalysis.summary}</Text>
                  </>
                )}

                {aiAnalysis.responseType && (
                  <>
                    <Text style={styles.aiSectionTitle}>Recommended Response</Text>
                    <Text style={styles.aiText}>{aiAnalysis.responseType}</Text>
                  </>
                )}

                {aiAnalysis.responseReasoning && (
                  <>
                    <Text style={styles.aiSectionTitle}>Reasoning</Text>
                    <Text style={styles.aiText}>{aiAnalysis.responseReasoning}</Text>
                  </>
                )}

                <View style={styles.aiMeta}>
                  {aiAnalysis.escalationRisk && (
                    <View style={styles.aiMetaItem}>
                      <Text style={styles.aiMetaLabel}>Risk Level:</Text>
                      <Text style={styles.aiMetaValue}>{aiAnalysis.escalationRisk}</Text>
                    </View>
                  )}
                  {aiAnalysis.confidence && (
                    <View style={styles.aiMetaItem}>
                      <Text style={styles.aiMetaLabel}>Confidence:</Text>
                      <Text style={styles.aiMetaValue}>
                        {Math.round(aiAnalysis.confidence * 100)}%
                      </Text>
                    </View>
                  )}
                </View>

                {aiAnalysis.keywords && aiAnalysis.keywords.length > 0 && (
                  <>
                    <Text style={styles.aiSectionTitle}>Keywords</Text>
                    <View style={styles.keywordsContainer}>
                      {aiAnalysis.keywords.map((keyword, idx) => (
                        <View key={idx} style={styles.keywordTag}>
                          <Text style={styles.keywordText}>{keyword}</Text>
                        </View>
                      ))}
                    </View>
                  </>
                )}
              </View>
            ) : (
              <View style={styles.noAIContainer}>
                <Text style={styles.noAI}>No AI analysis available for this report.</Text>
                {isMunicipal && (
                  <Pressable
                    onPress={handleAIAnalysis}
                    style={styles.generateButton}
                    disabled={generatingAI}
                  >
                    {generatingAI ? (
                      <ActivityIndicator size="small" color={colors.primary} />
                    ) : (
                      <>
                        <Ionicons name="sparkles" size={16} color={colors.primary} />
                        <Text style={styles.generateButtonText}>Generate AI Analysis</Text>
                      </>
                    )}
                  </Pressable>
                )}
              </View>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", gap: spacing.sm },
  title: { color: colors.text, fontWeight: "800", fontSize: 15, flex: 1 },
  meta: { color: colors.muted, fontSize: 12, marginTop: 2 },
  desc: { color: colors.muted, marginTop: spacing.sm, lineHeight: 18 },
  badge: {
    marginTop: spacing.sm,
    paddingVertical: 8,
    paddingHorizontal: spacing.md,
    borderRadius: 999,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
  },
  badgeText: { color: colors.text, fontSize: 11, fontWeight: "800" },
  aiBadge: { 
    color: colors.primary, 
    backgroundColor: "rgba(106,228,255,0.2)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  loc: { color: colors.muted, marginTop: spacing.sm, fontSize: 12 },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.sm,
  },
  aiButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 20,
    backgroundColor: "rgba(106,228,255,0.15)",
    borderWidth: 1,
    borderColor: "rgba(106,228,255,0.3)",
  },
  aiButtonDisabled: {
    opacity: 0.6,
  },
  aiButtonText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: "700",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: spacing.lg,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.1)",
  },
  modalTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
  },
  modalClose: {
    color: colors.muted,
    fontSize: 24,
    fontWeight: "300",
  },
  aiContent: {
    paddingTop: spacing.sm,
  },
  aiSectionTitle: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "800",
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  aiText: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  aiMeta: {
    flexDirection: "row",
    gap: spacing.md,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
  },
  aiMetaItem: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  aiMetaLabel: {
    color: colors.muted,
    fontSize: 12,
  },
  aiMetaValue: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "capitalize",
  },
  keywordsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  keywordTag: {
    backgroundColor: "rgba(106,228,255,0.2)",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(106,228,255,0.3)",
  },
  keywordText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: "700",
  },
  noAIContainer: {
    alignItems: "center",
    padding: spacing.lg,
  },
  noAI: {
    color: colors.muted,
    fontStyle: "italic",
    textAlign: "center",
    marginBottom: spacing.md,
  },
  generateButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 20,
    backgroundColor: "rgba(106,228,255,0.15)",
    borderWidth: 1,
    borderColor: "rgba(106,228,255,0.3)",
    marginTop: spacing.sm,
  },
  generateButtonText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "700",
  },
});

