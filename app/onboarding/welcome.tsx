import React from "react";
import {
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { router } from "expo-router";

import {
  Screen,
  PrimaryButton,
} from "@/components";

import {
  Colors,
  Spacing,
  Typography,
} from "@/theme";

export default function WelcomeScreen() {
  return (
    <Screen>
      <View style={styles.container}>

        <Image
          source={require("../../assets/images/logo/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.title}>
          Welcome to{"\n"}LifePilot AI
        </Text>

        <Text style={styles.subtitle}>
          Your AI Chief of Staff
        </Text>

        <Text style={styles.description}>
          Manage your emails, calendar, tasks,
          subscriptions and documents from one
          intelligent workspace.
        </Text>

        <View style={styles.buttonContainer}>
          <PrimaryButton
            title="Get Started"
            onPress={() =>
              router.push("/onboarding/onboarding")
            }
          />

          <Text
            style={styles.signIn}
            onPress={() => router.push("/onboarding/signup")}
          >
            Already have an account?{" "}
            <Text style={styles.link}>
              Sign In
            </Text>
          </Text>
        </View>

      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.xxxl,
  },

  logo: {
    width: 110,
    height: 110,
    marginTop: 40,
  },

  title: {
    fontSize: 40,
    fontWeight: "800",
    color: Colors.text,
    textAlign: "center",
  },

  subtitle: {
    marginTop: Spacing.md,
    fontSize: Typography.h3,
    color: Colors.primary,
    fontWeight: "600",
  },

  description: {
    marginTop: Spacing.lg,
    textAlign: "center",
    color: Colors.textSecondary,
    fontSize: Typography.body,
    lineHeight: 26,
    paddingHorizontal: Spacing.lg,
  },

  buttonContainer: {
    width: "100%",
  },

  signIn: {
    marginTop: Spacing.lg,
    textAlign: "center",
    color: Colors.textSecondary,
    fontSize: Typography.body,
  },

  link: {
    color: Colors.primary,
    fontWeight: "700",
  },
});