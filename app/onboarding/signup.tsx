import React, { useState } from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";

import {
  AppTextInput,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from "@/components";

import {
  Colors,
  Spacing,
  Typography,
} from "@/theme";

export default function SignupScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  return (
    <Screen>
      <View style={styles.container}>

        <Image
          source={require("../../assets/images/logo/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.title}>
          Create Account
        </Text>

        <Text style={styles.subtitle}>
          Start organizing your life with AI.
        </Text>

        <View style={styles.form}>

          <AppTextInput
            label="Full Name"
            placeholder="Enter your name"
            value={name}
            onChangeText={setName}
          />

          <AppTextInput
            label="Email"
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <AppTextInput
            label="Password"
            placeholder="Create a password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <AppTextInput
            label="Confirm Password"
            placeholder="Confirm password"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          <PrimaryButton
            title="Create Account"
            onPress={() => {
              // Supabase signup later
            }}
          />

          <SecondaryButton
            title="Continue with Google"
            onPress={() => {}}
          />

        </View>

        <Pressable
          onPress={() => router.replace("/onboarding/login")}
        >
          <Text style={styles.footer}>
            Already have an account?{" "}
            <Text style={styles.link}>
              Sign In
            </Text>
          </Text>
        </Pressable>

      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    paddingVertical: Spacing.xxxl,
  },

  logo: {
    width: 90,
    height: 90,
    alignSelf: "center",
    marginTop: 20,
  },

  title: {
    marginTop: Spacing.xl,
    fontSize: Typography.h1,
    fontWeight: "700",
    color: Colors.text,
    textAlign: "center",
  },

  subtitle: {
    marginTop: Spacing.sm,
    textAlign: "center",
    color: Colors.textSecondary,
    fontSize: Typography.body,
  },

  form: {
    marginTop: Spacing.xxxl,
  },

  footer: {
    textAlign: "center",
    color: Colors.textSecondary,
    fontSize: Typography.body,
  },

  link: {
    color: Colors.primary,
    fontWeight: "700",
  },
});