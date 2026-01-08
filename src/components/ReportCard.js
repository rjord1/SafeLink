import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Card from "./Card";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";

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

export default function ReportCard({ report }) {
  return (
    <Card style={{ marginBottom: spacing.md }}>
      <View style={styles.row}>
        <Text style={styles.title}>{report.title}</Text>
        <Text style={styles.meta}>{timeAgo(report.createdAt)}</Text>
      </View>

      <Text style={styles.desc} numberOfLines={3}>
        {report.description}
      </Text>

      <View style={[styles.badge, { backgroundColor: badgeColor(report.category) }]}>
        <Text style={styles.badgeText}>{report.category.toUpperCase()}</Text>
        <Text style={styles.badgeText}>•</Text>
        <Text style={styles.badgeText}>{report.severity.toUpperCase()}</Text>
        {report.isAnonymous ? (
          <>
            <Text style={styles.badgeText}>•</Text>
            <Text style={styles.badgeText}>ANON</Text>
          </>
        ) : null}
      </View>

      <Text style={styles.loc}>📍 {report.locationName}</Text>
    </Card>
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
  loc: { color: colors.muted, marginTop: spacing.sm, fontSize: 12 },
});

