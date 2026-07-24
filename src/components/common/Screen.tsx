import React, { ReactNode } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  Colors,
  Spacing,
} from "@/theme";

interface ScreenProps {
  children: ReactNode;
  style?: ViewStyle;
}

export default function Screen({
  children,
  style,
}: ScreenProps) {
  return (
    <SafeAreaView
      edges={["top"]}
      style={styles.safeArea}
    >
      <View style={[styles.container, style]}>
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  container: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
});