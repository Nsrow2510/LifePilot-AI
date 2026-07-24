import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { TaskCategory } from "@/types/task";

interface CategorySelectorProps {
  value?: TaskCategory;
  onChange: (category: TaskCategory) => void;
}

const categories: {
  label: TaskCategory;
  emoji: string;
}[] = [
  {
    label: "Study",
    emoji: "📚",
  },
  {
    label: "Work",
    emoji: "💼",
  },
  {
    label: "Personal",
    emoji: "🏠",
  },
  {
    label: "Shopping",
    emoji: "🛒",
  },
  {
    label: "Health",
    emoji: "💪",
  },
  {
    label: "Finance",
    emoji: "💰",
  },
  {
    label: "Travel",
    emoji: "✈️",
  },
  {
    label: "Documents",
    emoji: "📄",
  },
  {
    label: "Others",
    emoji: "📦",
  },
];

export default function CategorySelector({
  value,
  onChange,
}: CategorySelectorProps) {
  return (
    <View style={styles.container}>
      {categories.map((category) => {
        const selected = value === category.label;

        return (
          <Pressable
            key={category.label}
            onPress={() => onChange(category.label)}
            style={[
              styles.chip,
              selected && styles.selectedChip,
            ]}
          >
            <Text style={styles.emoji}>
              {category.emoji}
            </Text>

            <Text
              style={[
                styles.label,
                selected && styles.selectedLabel,
              ]}
            >
              {category.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 8,
    marginBottom: 16,
  },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#FFFFFF",
  },

  selectedChip: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },

  emoji: {
    fontSize: 16,
    marginRight: 6,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },

  selectedLabel: {
    color: "#FFFFFF",
  },
});
