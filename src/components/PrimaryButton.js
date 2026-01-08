import React from "react";
import { Pressable, Text, StyleSheet } from "react-native";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";

export default function PrimaryButton({ label, onPress, variant = "primary", style }) {
  const bg =
    variant === "primary"
      ? "rgba(106,228,255,0.20)"
      : variant === "accent"
      ? "rgba(255,159,67,0.22)"
      : "rgba(255,255,255,0.10)";

  const border =
    variant === "primary"
      ? "rgba(106,228,255,0.40)"
      : variant === "accent"
      ? "rgba(255,159,67,0.45)"
      : "rgba(255,255,255,0.18)";

  return (
    <Pressable onPress={onPress} style={[styles.btn, { backgroundColor: bg, borderColor: border }, style]}>
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { color: colors.text, fontWeight: "700" },
});

