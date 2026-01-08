import React from "react";
import { Pressable, Text, StyleSheet } from "react-native";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";

export default function Chip({ label, selected, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? "rgba(106,228,255,0.20)" : "rgba(255,255,255,0.08)",
          borderColor: selected ? "rgba(106,228,255,0.45)" : "rgba(255,255,255,0.14)",
        },
      ]}
    >
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingVertical: 8,
    paddingHorizontal: spacing.md,
    borderRadius: 999,
    borderWidth: 1,
  },
  text: { color: colors.text, fontSize: 12, fontWeight: "600" },
});

