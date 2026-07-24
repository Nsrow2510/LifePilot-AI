import React, { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  View,
  Pressable,
} from "react-native";
import { router } from "expo-router";

import Screen from "@/components/common/Screen";
import PrimaryButton from "@/components/buttons/PrimaryButton";
import AppTextInput from "@/components/inputs/AppTextInput";

import { signIn } from "@/services/auth/authService";

import {
  Colors,
  Spacing,
  Typography,
} from "@/theme";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  async function handleLogin() {
    setEmailError("");
    setPasswordError("");

    let valid = true;

    if (!email.trim()) {
      setEmailError("Email is required");
      valid = false;
    }

    if (!password.trim()) {
      setPasswordError("Password is required");
      valid = false;
    }

    if (!valid) return;

    try {
      setLoading(true);

      const { error } = await signIn(
        email.trim(),
        password
      );

      if (error) {
        Alert.alert("Login Failed", error.message);
        return;
      }

      router.replace("/");
    } catch {
      Alert.alert(
        "Error",
        "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <View style={styles.container}>
        <View>
          <Text style={styles.title}>
            Welcome Back
          </Text>

          <Text style={styles.subtitle}>
            Sign in to continue using LifePilot AI
          </Text>

          <View style={{ height: Spacing.xxl }} />

          <AppTextInput
            label="Email"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            error={emailError}
          />

          <AppTextInput
            label="Password"
            placeholder="Password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            error={passwordError}
          />

          <Pressable
            onPress={() =>
              router.push("/auth/forgot-password")
            }
          >
            <Text style={styles.forgot}>
              Forgot Password?
            </Text>
          </Pressable>
        </View>

        <View>
          <PrimaryButton
            title="Sign In"
            onPress={handleLogin}
            loading={loading}
          />

          <Pressable
            onPress={() =>
              router.push("/auth/signup")
            }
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

  title: {
    fontSize: Typography.h1,
    fontWeight: "700",
    color: Colors.text,
    marginTop: 40,
  },

  subtitle: {
    marginTop: Spacing.sm,
    color: Colors.textSecondary,
    fontSize: Typography.body,
    marginBottom: Spacing.xl,
  },

  forgot: {
    alignSelf: "flex-end",
    color: Colors.primary,
    fontWeight: "600",
    marginTop: -Spacing.md,
  },

  footer: {
    marginTop: Spacing.lg,
    textAlign: "center",
    color: Colors.textSecondary,
  },

  link: {
    color: Colors.primary,
    fontWeight: "700",
  },
});