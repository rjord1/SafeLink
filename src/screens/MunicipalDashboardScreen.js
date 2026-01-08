import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import Screen from "../components/Screen";
import GradientHeader from "../components/GradientHeader";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { useReports } from "../store/ReportStore";

function fakeAISummary(reports) {
  const byCat = reports.reduce((acc, r) => {
    acc[r.category] = (acc[r.category] || 0) + 1;
    return acc;
  }, {});
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 2);

  const topLine = top.length
    ? `Top trends: ${top.map(([c, n]) => `${c} (${n})`).join(", ")}.`
    : "No trends yet.";

  return [
    "AI Summary (mock):",
    topLine,
    "Suggested focus: improve lighting, encourage neighborhood check-ins, and publish weekly community updates.",
    "Note: This is placeholder logic — can be replaced with real AI later.",
  ].join("\n");
}

export default function MunicipalDashboardScreen() {
  const { reports } = useReports();
  const [aiText] = useState(() => fakeAISummary(reports));

  const totalThisWeek = useMemo(() => Math.min(47, reports.length + 11), [reports.length]);

  const topCategories = useMemo(() => {
    const counts = reports.reduce((acc, r) => {
      acc[r.category] = (acc[r.category] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [reports]);

  return (
    <Screen>
      <GradientHeader title="Safety Dashboard" subtitle="Municipal + community action insights (mock)" />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        <Card>
          <Text style={styles.h2}>Last 7 days</Text>
          <View style={styles.bigRow}>
            <View>
              <Text style={styles.bigNum}>{totalThisWeek}</Text>
              <Text style={styles.bigLabel}>Total Reports This Week</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.delta}>+12%</Text>
              <Text style={styles.deltaLabel}>from last week</Text>
            </View>
          </View>

          <View style={styles.sparkWrap}>
            {/* Chart placeholder (simple bars) */}
            {[8, 12, 10, 14, 9, 13, 11].map((v, idx) => (
              <View key={idx} style={[styles.sparkBar, { height: 6 + v }]} />
            ))}
          </View>
        </Card>

        <Card style={{ marginTop: spacing.lg }}>
          <Text style={styles.h2}>Reports by Category</Text>
          <View style={{ marginTop: spacing.md }}>
            {topCategories.map(([cat, n]) => (
              <View key={cat} style={styles.catRow}>
                <Text style={styles.catLabel}>{cat}</Text>
                <Text style={styles.catValue}>{n}</Text>
              </View>
            ))}
          </View>
        </Card>

        <Card style={{ marginTop: spacing.lg }}>
          <Text style={styles.h2}>AI Summary</Text>
          <Text style={styles.aiText}>{aiText}</Text>
        </Card>

        <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
          <PrimaryButton label="Review Reports" onPress={() => {}} />
          <PrimaryButton label="Export Summary" variant="neutral" onPress={() => {}} />
          <PrimaryButton label="Send Community Update" variant="accent" onPress={() => {}} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  h2: { color: colors.text, fontSize: 16, fontWeight: "900" },
  bigRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: spacing.md },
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
    width: 12,
    borderRadius: 10,
    backgroundColor: "rgba(106,228,255,0.35)",
    borderWidth: 1,
    borderColor: "rgba(106,228,255,0.45)",
  },
  catRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },
  catLabel: { color: colors.muted, fontWeight: "800" },
  catValue: { color: colors.text, fontWeight: "900" },
  aiText: { color: colors.muted, marginTop: spacing.md, lineHeight: 18 },
});

