import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

import { Check } from "lucide-react-native";

import {
  Colors,
  Spacing,
} from "@/theme";

const COLORS = [
  "#4F46E5",
  "#EF4444",
  "#22C55E",
  "#F59E0B",
  "#06B6D4",
  "#A855F7",
];

interface Props {
  value: string;
  onChange(color: string): void;
}

export default function ColorPicker({
  value,
  onChange,
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        Event Color
      </Text>

      <View style={styles.row}>
        {COLORS.map((color) => (
          <Pressable
            key={color}
            onPress={() =>
              onChange(color)
            }
            style={[
              styles.circle,
              {
                backgroundColor:
                  color,
              },
            ]}
          >
            {value === color && (
              <Check
                size={18}
                color="#fff"
              />
            )}
          </Pressable>
        ))}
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

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  circle: {
    width: 42,
    height: 42,
    borderRadius: 21,

    justifyContent: "center",
    alignItems: "center",
  },
});