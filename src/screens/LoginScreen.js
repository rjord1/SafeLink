import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import Screen from "../components/Screen";
import GradientHeader from "../components/GradientHeader";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { useUser, defaultUsers } from "../store/UserStore";
import { Ionicons } from "@expo/vector-icons";

export default function LoginScreen() {
  const { login } = useUser();

  return (
    <Screen>
      <GradientHeader
        title="SafeLink"
        subtitle="Select a user to continue"
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        <Text style={styles.description}>
          Choose a user type to explore the app. Both sides have different features and views.
        </Text>

        <Card style={{ marginTop: spacing.lg }}>
          <View style={styles.userHeader}>
            <View style={[styles.iconContainer, { backgroundColor: "rgba(106,228,255,0.2)" }]}>
              <Ionicons name="person" size={32} color={colors.primary} />
            </View>
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={styles.userName}>{defaultUsers.consumer.name}</Text>
              <Text style={styles.userSub}>{defaultUsers.consumer.neighborhood}</Text>
              <Text style={styles.userType}>Consumer User</Text>
            </View>
          </View>

          <Text style={styles.userDesc}>
            Report incidents, view community feed, check safety heatmaps, and contribute to your neighborhood.
          </Text>

          <View style={styles.featuresList}>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.featureText}>Report incidents</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.featureText}>Community feed</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.featureText}>Safety heatmap</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.featureText}>Profile & preferences</Text>
            </View>
          </View>

          <PrimaryButton
            label="Continue as Consumer"
            onPress={() => login("consumer")}
            style={{ marginTop: spacing.md }}
          />
        </Card>

        <Card style={{ marginTop: spacing.lg }}>
          <View style={styles.userHeader}>
            <View style={[styles.iconContainer, { backgroundColor: "rgba(255,159,67,0.2)" }]}>
              <Ionicons name="business" size={32} color={colors.accent} />
            </View>
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={styles.userName}>{defaultUsers.municipal.name}</Text>
              <Text style={styles.userSub}>{defaultUsers.municipal.department}</Text>
              <Text style={styles.userType}>Municipal User</Text>
            </View>
          </View>

          <Text style={styles.userDesc}>
            Monitor jurisdiction safety, view analytics, access AI-generated reports, and manage community insights.
          </Text>

          <View style={styles.featuresList}>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.featureText}>Municipal dashboard</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.featureText}>AI-generated reports</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.featureText}>Community feed monitoring</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.featureText}>Analytics & insights</Text>
            </View>
          </View>

          <PrimaryButton
            label="Continue as Municipal"
            variant="accent"
            onPress={() => login("municipal")}
            style={{ marginTop: spacing.md }}
          />
        </Card>

        <Text style={styles.note}>
          This is a demo mode. In production, users would authenticate with credentials.
        </Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  description: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  userHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  userName: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  userSub: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 2,
  },
  userType: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 4,
  },
  userDesc: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  featuresList: {
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  feature: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  featureText: {
    color: colors.muted,
    fontSize: 13,
  },
  note: {
    color: "rgba(234,242,255,0.55)",
    marginTop: spacing.lg,
    fontSize: 12,
    lineHeight: 16,
    textAlign: "center",
  },
});
