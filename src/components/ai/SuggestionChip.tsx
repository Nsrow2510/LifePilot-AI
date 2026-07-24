import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";

import { Colors, Spacing, Typography } from "@/theme";

interface Props {
  text: string;
  onPress: () => void;
}

export default function SuggestionChip({
  text,
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        pressed && styles.pressed,
      ]}
    >
      <Text
        numberOfLines={1}
        style={styles.text}
      >
        {text}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    backgroundColor: Colors.surface,

    borderRadius: 999,

    borderWidth: 1,
    borderColor: Colors.border,

    paddingVertical: 12,
    paddingHorizontal: 18,

    marginRight: Spacing.sm,
    marginBottom: Spacing.sm,

    justifyContent: "center",
    alignItems: "center",
  },

  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },

  text: {
    color: Colors.text,
    fontSize: Typography.caption,
    fontWeight: "600",
  },
});