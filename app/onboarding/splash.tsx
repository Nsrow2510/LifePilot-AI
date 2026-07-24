import React, { useEffect, useRef } from "react";
import {
  Animated,
  StyleSheet,
  View,
} from "react-native";
import { router } from "expo-router";

import { Colors, Typography, Spacing } from "@/theme";
import {
  hasCompletedOnboarding,
  DEV_ALWAYS_SHOW_ONBOARDING,
} from "@/utils/storage";

export default function SplashScreen() {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),

      Animated.spring(scale, {
        toValue: 1,
        friction: 6,
        tension: 70,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(async () => {
    const completed = DEV_ALWAYS_SHOW_ONBOARDING
      ? false
      : await hasCompletedOnboarding();

      router.replace(
        completed
          ? "/(tabs)/home"
          : "/onboarding/welcome"
      );
    }, 2200);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <Animated.Image
        source={require("../../assets/images/logo/logo.png")}
        style={[
          styles.logo,
          {
            opacity,
            transform: [{ scale }],
          },
        ]}
      />

      <Animated.Text
        style={[
          styles.title,
          {
            opacity,
          },
        ]}
      >
        LifePilot AI
      </Animated.Text>

      <Animated.Text
        style={[
          styles.subtitle,
          {
            opacity,
          },
        ]}
      >
        Your AI Chief of Staff
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },

  logo: {
    width: 120,
    height: 120,
    marginBottom: Spacing.xxl,
  },

  title: {
    fontSize: 42,
    fontWeight: "800",
    color: Colors.text,
    textAlign: "center",
  },

  subtitle: {
    marginTop: Spacing.md,
    fontSize: Typography.body,
    color: Colors.textSecondary,
    textAlign: "center",
  },
});