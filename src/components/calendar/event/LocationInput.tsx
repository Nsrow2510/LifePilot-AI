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

export default function LocationInput({
  value,
  onChange,
}: Props) {
  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder="Location"
      placeholderTextColor={Colors.textSecondary}
      style={styles.input}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    height: 56,

    borderRadius: 16,

    borderWidth: 1,

    borderColor: Colors.border,

    backgroundColor: Colors.surface,

    paddingHorizontal: Spacing.lg,

    fontSize: 16,

    color: Colors.text,

    marginBottom: Spacing.md,
  },
});