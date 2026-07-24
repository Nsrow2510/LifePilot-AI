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

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <Screen>
      <View style={styles.container}>

        <Image
          source={require("../../assets/images/logo/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.title}>
          Welcome Back
        </Text>

        <Text style={styles.subtitle}>
          Sign in to continue using LifePilot AI
        </Text>

        <View style={styles.form}>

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
            placeholder="Enter your password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <Pressable>
            <Text style={styles.forgotPassword}>
              Forgot Password?
            </Text>
          </Pressable>

          <PrimaryButton
            title="Sign In"
            onPress={() => {
              // Supabase login later
            }}
          />

          <SecondaryButton
            title="Continue with Google"
            onPress={() => {}}
          />

        </View>

        <Pressable
          onPress={() =>
            router.push("/onboarding/signup")
          }
        >
          <Text style={styles.footer}>
            Don't have an account?{" "}
            <Text style={styles.link}>
              Create Account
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

  forgotPassword: {
    alignSelf: "flex-end",
    color: Colors.primary,
    marginBottom: Spacing.xl,
    fontWeight: "600",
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