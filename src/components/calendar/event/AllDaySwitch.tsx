import React from "react";
import {
  View,
  Text,
  Switch,
  StyleSheet,
} from "react-native";

import {
  Colors,
  Spacing,
} from "@/theme";

interface Props {
  value: boolean;
  onChange(value: boolean): void;
}

export default function AllDaySwitch({
  value,
  onChange,
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        All Day
      </Text>

      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{
          false: "#D1D5DB",
          true: Colors.primary,
        }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.lg,

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between",
  },

  label: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
  },
});