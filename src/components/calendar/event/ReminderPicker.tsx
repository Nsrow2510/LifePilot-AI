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

const reminders = [
  {
    label: "None",
    value: 0,
  },
  {
    label: "5 min",
    value: 5,
  },
  {
    label: "15 min",
    value: 15,
  },
  {
    label: "30 min",
    value: 30,
  },
  {
    label: "1 hour",
    value: 60,
  },
  {
    label: "1 day",
    value: 1440,
  },
];

interface Props {
  value: number;
  onChange(value: number): void;
}

export default function ReminderPicker({
  value,
  onChange,
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        Reminder
      </Text>

      <View style={styles.wrap}>
        {reminders.map((item) => {
          const selected =
            item.value === value;

          return (
            <Pressable
              key={item.value}
              onPress={() =>
                onChange(item.value)
              }
              style={[
                styles.chip,
                selected &&
                  styles.selected,
              ]}
            >
              <Text
                style={[
                  styles.text,
                  selected &&
                    styles.selectedText,
                ]}
              >
                {item.label}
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
    marginBottom: 24,
  },

  label: {
    fontWeight: "600",
    marginBottom: 12,
    color: Colors.text,
  },

  wrap: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  chip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    marginRight: 8,
    marginBottom: 8,
  },

  selected: {
    backgroundColor:
      Colors.primary,
    borderColor:
      Colors.primary,
  },

  text: {
    color: Colors.text,
    fontWeight: "500",
  },

  selectedText: {
    color: "#fff",
  },
});