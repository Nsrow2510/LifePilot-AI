import React, { useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";

import Screen from "@/components/common/Screen";
import PrimaryButton from "@/components/buttons/PrimaryButton";
import AppTextInput from "@/components/inputs/AppTextInput";

import { signUp } from "@/services/auth/authService";

import {
  Colors,
  Spacing,
  Typography,
} from "@/theme";

export default function SignupScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmError, setConfirmError] = useState("");

  async function handleSignup() {
    setEmailError("");
    setPasswordError("");
    setConfirmError("");

    let valid = true;

    if (!email.trim()) {
      setEmailError("Email is required");
      valid = false;
    }

    if (!password) {
      setPasswordError("Password is required");
      valid = false;
    }

    if (password.length < 6) {
      setPasswordError("Password must be at least 6 characters");
      valid = false;
    }

    if (password !== confirmPassword) {
      setConfirmError("Passwords do not match");
      valid = false;
    }

    if (!valid) return;

    try {
      setLoading(true);

      const { error } = await signUp(
        email.trim(),
        password
      );

      if (error) {
        Alert.alert("Signup Failed", error.message);
        return;
      }

      Alert.alert(
        "Success",
        "Account created successfully. Please check your email to verify your account."
      );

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
          <Text style={styles.title}>Create Account</Text>

          <Text style={styles.subtitle}>
            Start organizing your life with LifePilot AI
          </Text>

          <AppTextInput
            label="Email"
            placeholder="you@example.com"
            autoCapitalize="none"
            keyboardType="email-address"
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

          <AppTextInput
            label="Confirm Password"
            placeholder="Confirm Password"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            error={confirmError}
          />
        </View>

        <View>
          <PrimaryButton
            title="Create Account"
            loading={loading}
            onPress={handleSignup}
          />

          <Pressable
            onPress={() => router.push("/auth/login")}
          >
            <Text style={styles.footer}>
              Already have an account?{" "}
              <Text style={styles.link}>
                Sign In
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
    fontSize: Typography.body,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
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