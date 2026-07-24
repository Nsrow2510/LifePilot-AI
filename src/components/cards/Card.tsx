import React, { ReactNode } from "react";
import { View, StyleSheet, ViewStyle } from "react-native";

import {
  Colors,
  Radius,
  Shadows,
  Spacing,
} from "@/theme";

interface CardProps {
  children: ReactNode;
  style?: ViewStyle;
}

export default function Card({
  children,
  style,
}: CardProps) {
  return (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,

    borderRadius: Radius.xl,

    padding: Spacing.xl,

    ...Shadows.small,
  },
});