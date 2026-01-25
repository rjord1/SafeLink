import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, TextInput, Switch, Pressable, ScrollView } from "react-native";
import Screen from "../components/Screen";
import GradientHeader from "../components/GradientHeader";
import Card from "../components/Card";
import PrimaryButton from "../components/PrimaryButton";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { categories, severityLevels } from "../data/mockData";
import { useReports } from "../store/ReportStore";

export default function ReportIncidentScreen({ navigation }) {
  const { addReport } = useReports();

  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("suspicious");
  const [severity, setSeverity] = useState("medium");
  const [isAnonymous, setIsAnonymous] = useState(true);

  const locationName = useMemo(() => "123 Oak Street, Birmingham, AL", []);

  const canSubmit = description.trim().length >= 10;

  const submit = () => {
    const id = `r_${Date.now()}`;
    const title = `${categories.find((c) => c.key === category)?.label || "Community Report"}`;

    addReport({
      id,
      type: "concern",
      title,
      description: description.trim(),
      category,
      severity,
      locationName,
      createdAt: Date.now(),
      isAnonymous,
    });

    navigation.navigate("Tabs", { screen: "Feed" });
  };

  return (
    <Screen>
      <GradientHeader
        title="Report Safety Concern"
        subtitle="Step 1 of 1 • Your identity can stay private."
        right={
          <Pressable onPress={() => navigation.goBack()}>
            <Text style={{ color: colors.text, fontWeight: "800" }}>Close</Text>
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        <Card>
          <Text style={styles.label}>Description</Text>
          <TextInput
            placeholder="Describe what happened..."
            placeholderTextColor="rgba(234,242,255,0.40)"
            value={description}
            onChangeText={setDescription}
            multiline
            style={styles.inputMultiline}
          />

          <Text style={[styles.label, { marginTop: spacing.md }]}>Category</Text>
          <View style={styles.rowWrap}>
            {categories.map((c) => (
              <Pressable
                key={c.key}
                onPress={() => setCategory(c.key)}
                style={[
                  styles.pill,
                  category === c.key && { borderColor: "rgba(106,228,255,0.55)", backgroundColor: "rgba(106,228,255,0.16)" },
                ]}
              >
                <Text style={styles.pillText}>{c.label}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.label, { marginTop: spacing.md }]}>Severity</Text>
          <View style={styles.rowWrap}>
            {severityLevels.map((s) => (
              <Pressable
                key={s.key}
                onPress={() => setSeverity(s.key)}
                style={[
                  styles.pill,
                  severity === s.key && { borderColor: "rgba(255,159,67,0.60)", backgroundColor: "rgba(255,159,67,0.16)" },
                ]}
              >
                <Text style={styles.pillText}>{s.label}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.label, { marginTop: spacing.md }]}>Photo (Optional)</Text>
          <View style={styles.photoBox}>
            <Text style={{ color: colors.muted }}>Add Photo (placeholder)</Text>
          </View>

          <Text style={[styles.label, { marginTop: spacing.md }]}>Location</Text>
          <View style={styles.locationBox}>
            <Text style={{ color: colors.text, fontWeight: "700" }}>📍 {locationName}</Text>
            <Text style={{ color: colors.muted, marginTop: 6, fontSize: 12 }}>
              Location is mocked for the shell build.
            </Text>
          </View>

          <View style={[styles.toggleRow, { marginTop: spacing.md }]}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: "800" }}>Report anonymously</Text>
              <Text style={{ color: colors.muted, marginTop: 4, fontSize: 12 }}>
                Your identity will not be shared.
              </Text>
            </View>
            <Switch value={isAnonymous} onValueChange={setIsAnonymous} />
          </View>

          <Text style={styles.helper}>
            SafeLink can later use AI to summarize and categorize reports for community alerts and municipal review.
          </Text>

          <PrimaryButton
            label={canSubmit ? "Submit Report" : "Add more details to submit"}
            variant="accent"
            onPress={submit}
            style={{ marginTop: spacing.md, opacity: canSubmit ? 1 : 0.55 }}
          />
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.text, fontWeight: "800" },
  inputMultiline: {
    marginTop: 8,
    minHeight: 110,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    color: colors.text,
    backgroundColor: "rgba(0,0,0,0.18)",
    textAlignVertical: "top",
  },
  rowWrap: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 10 },
  pill: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  pillText: { color: colors.text, fontSize: 12, fontWeight: "700" },
  photoBox: {
    marginTop: 8,
    height: 90,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.18)",
  },
  locationBox: {
    marginTop: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    backgroundColor: "rgba(0,0,0,0.18)",
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  helper: { color: "rgba(234,242,255,0.55)", marginTop: spacing.md, fontSize: 12, lineHeight: 16 },
});

