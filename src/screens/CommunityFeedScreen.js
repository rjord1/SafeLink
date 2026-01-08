import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, FlatList, Modal, TextInput, Pressable } from "react-native";
import Screen from "../components/Screen";
import GradientHeader from "../components/GradientHeader";
import Chip from "../components/Chip";
import PrimaryButton from "../components/PrimaryButton";
import ReportCard from "../components/ReportCard";
import Card from "../components/Card";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { categories } from "../data/mockData";
import { useReports } from "../store/ReportStore";

export default function CommunityFeedScreen({ navigation }) {
  const { reports, addReport } = useReports();
  const [activeCategory, setActiveCategory] = useState("all");

  // create post modal
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [anon, setAnon] = useState(true);

  const filtered = useMemo(() => {
    if (activeCategory === "all") return reports;
    return reports.filter((r) => r.category === activeCategory);
  }, [reports, activeCategory]);

  const submitPost = () => {
    const id = `p_${Date.now()}`;
    addReport({
      id,
      type: "update",
      title: title.trim() || "Community Update",
      description: desc.trim() || "Update shared with the community.",
      category: activeCategory === "all" ? "other" : activeCategory,
      severity: "low",
      locationName: "Oak Street Neighborhood",
      createdAt: Date.now(),
      isAnonymous: anon,
    });
    setTitle("");
    setDesc("");
    setAnon(true);
    setOpen(false);
  };

  return (
    <Screen>
      <GradientHeader
        title="Community Feed"
        subtitle="Connect with your neighborhood — concerns + updates."
        right={
          <Pressable onPress={() => navigation.navigate("ReportIncident")}>
            <Text style={{ color: colors.text, fontWeight: "800" }}>Report</Text>
          </Pressable>
        }
      />

      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
        <View style={styles.chipsRow}>
          <Chip label="All" selected={activeCategory === "all"} onPress={() => setActiveCategory("all")} />
          {categories.map((c) => (
            <Chip
              key={c.key}
              label={c.label}
              selected={activeCategory === c.key}
              onPress={() => setActiveCategory(c.key)}
            />
          ))}
        </View>

        <PrimaryButton
          label="Post Community Update"
          variant="primary"
          onPress={() => setOpen(true)}
          style={{ marginTop: spacing.md }}
        />
      </View>

      <FlatList
        contentContainerStyle={{ padding: spacing.lg, paddingTop: spacing.md, paddingBottom: 40 }}
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ReportCard report={item} />}
        ListEmptyComponent={
          <Text style={{ color: colors.muted, padding: spacing.lg }}>
            No posts yet for this category.
          </Text>
        }
      />

      <Modal visible={open} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>New Community Update</Text>

            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Title (optional)"
              placeholderTextColor="rgba(234,242,255,0.45)"
              style={styles.modalInput}
            />
            <TextInput
              value={desc}
              onChangeText={setDesc}
              placeholder="What's happening in your neighborhood?"
              placeholderTextColor="rgba(234,242,255,0.45)"
              style={[styles.modalInput, { minHeight: 110, textAlignVertical: "top" }]}
              multiline
            />

            <Card style={{ marginTop: spacing.md }}>
              <Text style={{ color: colors.text, fontWeight: "800" }}>
                Post anonymously: <Text style={{ color: colors.muted }}>{anon ? "Yes" : "No"}</Text>
              </Text>
              <View style={{ flexDirection: "row", gap: spacing.md, marginTop: spacing.md }}>
                <PrimaryButton
                  label="Anonymous"
                  variant={anon ? "accent" : "neutral"}
                  onPress={() => setAnon(true)}
                  style={{ flex: 1 }}
                />
                <PrimaryButton
                  label="Not anonymous"
                  variant={!anon ? "accent" : "neutral"}
                  onPress={() => setAnon(false)}
                  style={{ flex: 1 }}
                />
              </View>
            </Card>

            <View style={{ flexDirection: "row", gap: spacing.md, marginTop: spacing.lg }}>
              <PrimaryButton label="Cancel" variant="neutral" onPress={() => setOpen(false)} style={{ flex: 1 }} />
              <PrimaryButton label="Post" variant="accent" onPress={submitPost} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)", justifyContent: "flex-end" },
  modalSheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: spacing.lg,
    borderTopWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
  },
  modalTitle: { color: colors.text, fontSize: 18, fontWeight: "900" },
  modalInput: {
    marginTop: spacing.md,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    color: colors.text,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
});

