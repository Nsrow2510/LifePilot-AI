import React from "react";
import {
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";

import {
  PrimaryButton,
  Screen,
} from "@/components";

import {
  Colors,
  Spacing,
  Typography,
} from "@/theme";

export default function FinishScreen() {
  return (
    <Screen>
      <View style={styles.container}>
        <Image
          source={require("../../assets/images/logo/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.title}>
          You're All Set!
        </Text>

        <Text style={styles.subtitle}>
          Welcome to LifePilot AI. Your personal AI assistant is ready to help
          you organize your life.
        </Text>

        <PrimaryButton
          title="Go to Dashboard"
          onPress={() => router.replace("/(tabs)/home")}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },

  logo: {
    width: 160,
    height: 160,
    marginBottom: Spacing.xl,
  },

  title: {
    fontSize: Typography.h1,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Spacing.md,
    textAlign: "center",
  },

  subtitle: {
    fontSize: Typography.body,
    color: Colors.textSecondary,
    textAlign: "center",
    marginBottom: Spacing.xxl,
    lineHeight: 24,
  },
});