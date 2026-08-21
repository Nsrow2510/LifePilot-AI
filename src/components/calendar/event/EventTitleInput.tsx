import React from "react";
import {
  TextInput,
  StyleSheet,
} from "react-native";

import {
  Colors,
  Spacing,
} from "@/theme";

interface Props {
  value: string;
  onChange(text: string): void;
}

export default function EventTitleInput({
  value,
  onChange,
}: Props) {
  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder="Event title"
      placeholderTextColor={Colors.textSecondary}
      style={styles.input}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    height: 58,

    borderRadius: 16,

    backgroundColor: Colors.surface,

    borderWidth: 1,

    borderColor: Colors.border,

    paddingHorizontal: Spacing.lg,

    fontSize: 18,

    fontWeight: "600",

    color: Colors.text,

    marginBottom: Spacing.md,
  },
});