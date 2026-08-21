import React, { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  ActivityIndicator,
  View,
} from "react-native";

import { useAuth } from "@/hooks/useAuth";

export default function Index() {
  const { user, loading: authLoading } =
    useAuth();

  const [
    checkingOnboarding,
    setCheckingOnboarding,
  ] = useState(true);

  const [
    hasSeenOnboarding,
    setHasSeenOnboarding,
  ] = useState(false);

  useEffect(() => {
    async function checkOnboarding() {
      try {
        const value =
          await AsyncStorage.getItem(
            "hasSeenOnboarding"
          );

        setHasSeenOnboarding(
          value === "true"
        );
      } catch (error) {
        console.log(
          "Error checking onboarding:",
          error
        );
      } finally {
        setCheckingOnboarding(false);
      }
    }

    checkOnboarding();
  }, []);

  if (
    checkingOnboarding ||
    authLoading
  ) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!hasSeenOnboarding) {
    return (
      <Redirect href="/onboarding/splash" />
    );
  }

  if (user) {
    return (
      <Redirect href="/(drawer)/(tabs)/home" />
    );
  }

  return (
    <Redirect href="/auth/login" />
  );
}