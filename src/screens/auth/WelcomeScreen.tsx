import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { router } from "expo-router";
import { signInWithGoogle } from "@/services/supabase/auth";

import Screen from "@/components/common/Screen";
import PrimaryButton from "@/components/buttons/PrimaryButton";

import {
  Colors,
  Spacing,
  Typography,
} from "@/theme";

export default function WelcomeScreen() {
  return (
    <Screen>
      <View style={styles.container}>
        <View style={styles.top}>
          <Text style={styles.logo}>🚀</Text>

          <Text style={styles.title}>
            LifePilot AI
          </Text>

          <Text style={styles.subtitle}>
            Your AI Chief of Staff
          </Text>

          <Text style={styles.description}>
            Organize your life, manage your tasks,
            and let AI help you stay ahead every day.
          </Text>
        </View>

        <View style={styles.bottom}>
          <PrimaryButton
            title="Continue with Email"
            onPress={() => router.push("/auth/login")}
          />

          <View style={{ height: Spacing.md }} />

          <PrimaryButton
            title="Continue with Google"
            onPress={async () => {
              try {
                await signInWithGoogle();
              } catch (e) {
                console.error(e);
              }
            }}
          />

          <Pressable
            onPress={() => router.push("/auth/signup")}
          >
            <Text style={styles.footer}>
              Don't have an account?{" "}
              <Text style={styles.link}>
                Create one
              </Text>
            </Text>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    paddingVertical: Spacing.xl,
  },

  top: {
    alignItems: "center",
    marginTop: 70,
  },

  logo: {
    fontSize: 72,
    marginBottom: Spacing.lg,
  },

  title: {
    fontSize: 34,
    fontWeight: "700",
    color: Colors.text,
  },

  subtitle: {
    marginTop: Spacing.sm,
    fontSize: Typography.body,
    color: Colors.primary,
    fontWeight: "600",
  },

  description: {
    marginTop: Spacing.lg,
    textAlign: "center",
    color: Colors.textSecondary,
    lineHeight: 24,
    paddingHorizontal: Spacing.lg,
  },

  bottom: {
    marginBottom: Spacing.xl,
  },

  footer: {
    textAlign: "center",
    marginTop: Spacing.lg,
    color: Colors.textSecondary,
  },

  link: {
    color: Colors.primary,
    fontWeight: "700",
  },
});