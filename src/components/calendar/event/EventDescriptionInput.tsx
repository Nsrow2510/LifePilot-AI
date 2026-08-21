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

export default function EventDescriptionInput({
  value,
  onChange,
}: Props) {
  return (
    <TextInput
      multiline
      numberOfLines={4}
      value={value}
      onChangeText={onChange}
      placeholder="Description"
      placeholderTextColor={Colors.textSecondary}
      style={styles.input}
      textAlignVertical="top"
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 120,

    borderRadius: 16,

    backgroundColor: Colors.surface,

    borderWidth: 1,

    borderColor: Colors.border,

    padding: Spacing.lg,

    fontSize: 16,

    color: Colors.text,

    marginBottom: Spacing.md,
  },
});