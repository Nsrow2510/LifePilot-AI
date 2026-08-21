import React from "react";
import {
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import { Search } from "lucide-react-native";

import {
  Colors,
  Radius,
  Spacing,
} from "@/theme";

interface Props {
  value: string;
  onChangeText: (text: string) => void;
}

export default function ConversationSearch({
  value,
  onChangeText,
}: Props) {
  return (
    <View style={styles.container}>
      <Search
        size={18}
        color={Colors.textSecondary}
      />

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Search conversations"
        placeholderTextColor={Colors.textSecondary}
        style={styles.input}
        returnKeyType="search"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.lg,
    marginVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    height: 46,
    borderRadius: Radius.lg,
  },

  input: {
    flex: 1,
    marginLeft: Spacing.sm,
    color: Colors.text,
    fontSize: 16,
  },
});