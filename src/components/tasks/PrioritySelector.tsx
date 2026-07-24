import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { TaskPriority } from "@/types/task";

interface PrioritySelectorProps {
  value: TaskPriority;
  onChange: (priority: TaskPriority) => void;
}

const priorities: {
  label: string;
  value: TaskPriority;
  emoji: string;
}[] = [
  {
    label: "High",
    value: "high",
    emoji: "🔥",
  },
  {
    label: "Medium",
    value: "medium",
    emoji: "🟠",
  },
  {
    label: "Low",
    value: "low",
    emoji: "🟢",
  },
];

export default function PrioritySelector({
  value,
  onChange,
}: PrioritySelectorProps) {
  return (
    <View style={styles.container}>
      {priorities.map((priority) => {
        const selected = priority.value === value;

        return (
          <Pressable
            key={priority.value}
            onPress={() => onChange(priority.value)}
            style={[
              styles.chip,
              selected && styles.selectedChip,
            ]}
          >
            <Text style={styles.emoji}>{priority.emoji}</Text>

            <Text
              style={[
                styles.label,
                selected && styles.selectedLabel,
              ]}
            >
              {priority.label}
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
    justifyContent: "space-between",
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