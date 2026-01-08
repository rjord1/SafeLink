import React, { useState } from "react";
import { View, Text, StyleSheet, Switch, ScrollView } from "react-native";
import Screen from "../components/Screen";
import GradientHeader from "../components/GradientHeader";
import Card from "../components/Card";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";

export default function ProfileScreen() {
  const [anonDefault, setAnonDefault] = useState(true);
  const [heatAlerts, setHeatAlerts] = useState(true);
  const [communityUpdates, setCommunityUpdates] = useState(true);

  return (
    <Screen>
      <GradientHeader title="Profile" subtitle="Your contributions and preferences" />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        <Card>
          <Text style={styles.name}>Sarah Johnson</Text>
          <Text style={styles.sub}>Oak Street Neighborhood</Text>

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statNum}>4</Text>
              <Text style={styles.statLab}>Reports</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statNum}>2</Text>
              <Text style={styles.statLab}>Updates</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statNum}>Active</Text>
              <Text style={styles.statLab}>Member</Text>
            </View>
          </View>
        </Card>

        <Card style={{ marginTop: spacing.lg }}>
          <Text style={styles.h2}>Preferences</Text>

          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.toggleTitle}>Private / anonymous reporting</Text>
              <Text style={styles.toggleDesc}>Default new reports to anonymous.</Text>
            </View>
            <Switch value={anonDefault} onValueChange={setAnonDefault} />
          </View>

          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.toggleTitle}>Heatmap alerts</Text>
              <Text style={styles.toggleDesc}>Notify me of unusual patterns.</Text>
            </View>
            <Switch value={heatAlerts} onValueChange={setHeatAlerts} />
          </View>

          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.toggleTitle}>Community updates</Text>
              <Text style={styles.toggleDesc}>Stay informed about neighborhood news.</Text>
            </View>
            <Switch value={communityUpdates} onValueChange={setCommunityUpdates} />
          </View>
        </Card>

        <Text style={styles.note}>
          This is a shell build. Later we can add authentication, real location, moderation rules, and municipal reporting exports.
        </Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  name: { color: colors.text, fontSize: 20, fontWeight: "900" },
  sub: { color: colors.muted, marginTop: 6 },
  statsRow: { flexDirection: "row", justifyContent: "space-between", marginTop: spacing.lg },
  stat: { flex: 1, alignItems: "center" },
  statNum: { color: colors.text, fontWeight: "900", fontSize: 16 },
  statLab: { color: colors.muted, marginTop: 4, fontSize: 12 },
  h2: { color: colors.text, fontSize: 16, fontWeight: "900" },
  toggleRow: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "rgba(255,255,255,0.06)",
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  toggleTitle: { color: colors.text, fontWeight: "800" },
  toggleDesc: { color: colors.muted, marginTop: 4, fontSize: 12 },
  note: { color: "rgba(234,242,255,0.55)", marginTop: spacing.lg, fontSize: 12, lineHeight: 16 },
});

