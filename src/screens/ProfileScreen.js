import React, { useState } from "react";
import { View, Text, StyleSheet, Switch, ScrollView, Alert } from "react-native";
import Screen from "../components/Screen";
import GradientHeader from "../components/GradientHeader";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { useUser } from "../store/UserStore";
import { Ionicons } from "@expo/vector-icons";

export default function ProfileScreen() {
  const { currentUser, logout } = useUser();
  const isMunicipal = currentUser?.type === "municipal";
  
  const [anonDefault, setAnonDefault] = useState(true);
  const [heatAlerts, setHeatAlerts] = useState(true);
  const [communityUpdates, setCommunityUpdates] = useState(true);
  const [reportNotifications, setReportNotifications] = useState(true);

  const handleLogout = () => {
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Log Out",
          style: "destructive",
          onPress: () => {
            logout();
          },
        },
      ]
    );
  };

  if (!currentUser) {
    return null;
  }

  return (
    <Screen>
      <GradientHeader 
        title="Profile" 
        subtitle={isMunicipal ? "Municipal account settings" : "Your contributions and preferences"} 
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        <Card>
          <View style={styles.userHeader}>
            <View style={[styles.avatar, { backgroundColor: isMunicipal ? "rgba(255,159,67,0.2)" : "rgba(106,228,255,0.2)" }]}>
              <Ionicons 
                name={isMunicipal ? "business" : "person"} 
                size={32} 
                color={isMunicipal ? colors.accent : colors.primary} 
              />
            </View>
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={styles.name}>{currentUser.name}</Text>
              <Text style={styles.sub}>
                {isMunicipal ? currentUser.department : currentUser.neighborhood}
              </Text>
              <Text style={styles.email}>{currentUser.email}</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            {isMunicipal ? (
              <>
                <View style={styles.stat}>
                  <Text style={styles.statNum}>{currentUser.reportsReviewed}</Text>
                  <Text style={styles.statLab}>Reports Reviewed</Text>
                </View>
                <View style={styles.stat}>
                  <Text style={styles.statNum}>{currentUser.aiReportsGenerated}</Text>
                  <Text style={styles.statLab}>AI Reports</Text>
                </View>
                <View style={styles.stat}>
                  <Text style={styles.statNum}>Active</Text>
                  <Text style={styles.statLab}>Municipal</Text>
                </View>
              </>
            ) : (
              <>
                <View style={styles.stat}>
                  <Text style={styles.statNum}>{currentUser.reportsCount}</Text>
                  <Text style={styles.statLab}>Reports</Text>
                </View>
                <View style={styles.stat}>
                  <Text style={styles.statNum}>{currentUser.updatesCount}</Text>
                  <Text style={styles.statLab}>Updates</Text>
                </View>
                <View style={styles.stat}>
                  <Text style={styles.statNum}>Active</Text>
                  <Text style={styles.statLab}>Member</Text>
                </View>
              </>
            )}
          </View>

          {isMunicipal && (
            <View style={styles.infoRow}>
              <Ionicons name="location" size={16} color={colors.muted} />
              <Text style={styles.infoText}>Jurisdiction: {currentUser.jurisdiction}</Text>
            </View>
          )}
        </Card>

        {!isMunicipal && (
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
        )}

        {isMunicipal && (
          <Card style={{ marginTop: spacing.lg }}>
            <Text style={styles.h2}>Municipal Settings</Text>

            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>New report notifications</Text>
                <Text style={styles.toggleDesc}>Get notified when new incidents are reported.</Text>
              </View>
              <Switch value={reportNotifications} onValueChange={setReportNotifications} />
            </View>

            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>AI report generation</Text>
                <Text style={styles.toggleDesc}>Automatically generate weekly AI summaries.</Text>
              </View>
              <Switch value={true} disabled />
            </View>

            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>Community feed monitoring</Text>
                <Text style={styles.toggleDesc}>Monitor community posts for moderation.</Text>
              </View>
              <Switch value={true} disabled />
            </View>
          </Card>
        )}

        <Card style={{ marginTop: spacing.lg }}>
          <Text style={styles.h2}>Account Information</Text>
          <View style={styles.infoRow}>
            <Ionicons name="calendar" size={16} color={colors.muted} />
            <Text style={styles.infoText}>
              Member since: {new Date(currentUser.memberSince).toLocaleDateString()}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="shield-checkmark" size={16} color={colors.muted} />
            <Text style={styles.infoText}>
              Account type: {isMunicipal ? "Municipal" : "Consumer"}
            </Text>
          </View>
        </Card>

        <PrimaryButton
          label="Log Out"
          variant="neutral"
          onPress={handleLogout}
          style={{ marginTop: spacing.lg }}
        />

        <Text style={styles.note}>
          {isMunicipal 
            ? "Municipal accounts have access to analytics, AI reports, and community monitoring tools."
            : "This is a shell build. Later we can add authentication, real location, moderation rules, and municipal reporting exports."}
        </Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  userHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { color: colors.text, fontSize: 20, fontWeight: "900" },
  sub: { color: colors.muted, marginTop: 6, fontSize: 14 },
  email: { color: colors.muted, marginTop: 4, fontSize: 12 },
  statsRow: { flexDirection: "row", justifyContent: "space-between", marginTop: spacing.lg },
  stat: { flex: 1, alignItems: "center" },
  statNum: { color: colors.text, fontWeight: "900", fontSize: 16 },
  statLab: { color: colors.muted, marginTop: 4, fontSize: 12 },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
  },
  infoText: { color: colors.muted, fontSize: 13 },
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

