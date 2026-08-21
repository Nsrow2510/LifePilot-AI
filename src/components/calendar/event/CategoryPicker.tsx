import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

import {
  Colors,
  Spacing,
} from "@/theme";

const categories = [
  "Personal",
  "Work",
  "Study",
  "Health",
  "Finance",
  "Travel",
];

interface Props {
  value: string;
  onChange(value: string): void;
}

export default function CategoryPicker({
  value,
  onChange,
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        Category
      </Text>

      <View style={styles.wrap}>
        {categories.map((category) => {
          const selected =
            value === category;

          return (
            <Pressable
              key={category}
              onPress={() =>
                onChange(category)
              }
              style={[
                styles.chip,
                selected &&
                  styles.selectedChip,
              ]}
            >
              <Text
                style={[
                  styles.text,
                  selected &&
                    styles.selectedText,
                ]}
              >
                {category}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.lg,
  },

  label: {
    marginBottom: 10,
    fontWeight: "600",
    color: Colors.text,
  },

  wrap: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,

    borderRadius: 20,

    borderWidth: 1,

    borderColor: Colors.border,

    backgroundColor: Colors.surface,

    marginRight: 8,
    marginBottom: 8,
  },

  selectedChip: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },

  text: {
    color: Colors.text,
    fontWeight: "500",
  },

  selectedText: {
    color: "#fff",
  },
});