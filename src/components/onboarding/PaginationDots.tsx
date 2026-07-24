import React from "react";
import {
  StyleSheet,
  View,
} from "react-native";

import {
  Colors,
  Spacing,
} from "@/theme";

interface Props {
  index: number;
  total: number;
}

export default function PaginationDots({
  index,
  total,
}: Props) {
  return (
    <View style={styles.container}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            index === i && styles.active,
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: Spacing.lg,
  },

  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginHorizontal: 6,
    backgroundColor: Colors.border,
  },

  active: {
    width: 28,
    backgroundColor: Colors.primary,
  },
});