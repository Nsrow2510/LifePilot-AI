import React, { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { AuthProvider } from "@/contexts/AuthContext";
import { ProfileProvider } from "@/contexts/ProfileContext";

import {
  requestNotificationPermission,
  setupNotificationChannel,
} from "@/services/notifications/notificationService";

export default function RootLayout() {
  useEffect(() => {
    async function setupNotifications() {
      try {
        await setupNotificationChannel();

        await requestNotificationPermission();
      } catch (error) {
        console.error(
          "Notification setup error:",
          error
        );
      }
    }

    setupNotifications();
  }, []);

  return (
    <AuthProvider>
      <ProfileProvider>
        <StatusBar style="dark" />

        <Stack
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="(drawer)" />
        </Stack>
      </ProfileProvider>
    </AuthProvider>
  );
}