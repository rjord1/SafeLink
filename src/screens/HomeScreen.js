import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Screen from "../components/Screen";
import GradientHeader from "../components/GradientHeader";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { useReports } from "../store/ReportStore";

export default function HomeScreen({ navigation }) {
  const { reports } = useReports();
  const weeklyCount = Math.min(reports.length + 11, 47); // mock-ish

  return (
    <Screen>
      <GradientHeader
        title="SafeLink"
        subtitle="Community-centered safety — built on connection, not fear."
      />

      <View style={styles.content}>
        <Card>
          <Text style={styles.h2}>Welcome</Text>
          <Text style={styles.p}>
            Report concerns, share updates, and see patterns — together.
          </Text>

          <View style={styles.grid}>
            <PrimaryButton
              label="Report an Incident"
              variant="accent"
              onPress={() => navigation.navigate("ReportIncident")}
              style={{ flex: 1 }}
            />
            <PrimaryButton
              label="View Heatmap"
              onPress={() => navigation.navigate("Heatmap")}
              style={{ flex: 1 }}
            />
          </View>

          <View style={styles.grid}>
            <PrimaryButton
              label="Community Feed"
              onPress={() => navigation.navigate("Feed")}
              style={{ flex: 1 }}
            />
            <PrimaryButton
              label="Safety Dashboard"
              onPress={() => navigation.navigate("Dashboard")}
              style={{ flex: 1 }}
            />
          </View>
        </Card>

        <Card style={{ marginTop: spacing.lg }}>
          <Text style={styles.h2}>Neighborhood Snapshot</Text>
          <Text style={styles.p}>Quick view of what's happening this week.</Text>

          <View style={styles.metricsRow}>
            <View style={styles.metric}>
              <Text style={styles.metricValue}>{weeklyCount}</Text>
              <Text style={styles.metricLabel}>Reports</Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricValue}>+12%</Text>
              <Text style={styles.metricLabel}>vs last week</Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricValue}>3</Text>
              <Text style={styles.metricLabel}>Hot zones</Text>
            </View>
          </View>
        </Card>

        <Text style={styles.footerNote}>
          SafeLink supports "de-policing" by strengthening community responsibility, awareness,
          and prevention — without replacing emergency services.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg },
  h2: { color: colors.text, fontSize: 16, fontWeight: "900" },
  p: { color: colors.muted, marginTop: 6, lineHeight: 18 },
  grid: { flexDirection: "row", gap: spacing.md, marginTop: spacing.md },
  metricsRow: { flexDirection: "row", justifyContent: "space-between", marginTop: spacing.md },
  metric: { flex: 1, alignItems: "center", paddingVertical: spacing.sm },
  metricValue: { color: colors.text, fontSize: 18, fontWeight: "900" },
  metricLabel: { color: colors.muted, marginTop: 4, fontSize: 12 },
  footerNote: { color: "rgba(234,242,255,0.55)", marginTop: spacing.lg, fontSize: 12, lineHeight: 16 },
});

