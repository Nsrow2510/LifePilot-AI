import React from "react";
import { router } from "expo-router";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";

import {
  User,
  Bell,
  Bot,
  Moon,
  Shield,
  Crown,
  Info,
  LogOut,
} from "lucide-react-native";

import {
  Screen,
  ProfileMenuItem,
  PrimaryButton,
} from "@/components";

import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";

import {
  Colors,
  Spacing,
  Typography,
} from "@/theme";

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const isLoggedIn = !!user;

  const {
    profile,
    clearProfile,
  } = useProfile();

  async function handleLogout() {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              clearProfile();

              await signOut();

              router.replace("/onboarding/welcome");
            } catch (error) {
              console.log("Logout Error:", error);
            }
          },
        },
      ]
    );
  }

  if (!isLoggedIn) {
  return (
    <Screen>
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          paddingHorizontal: 24,
        }}
      >
        <View
          style={{
            alignItems: "center",
            marginBottom: 40,
          }}
        >
          <View
            style={{
              width: 110,
              height: 110,
              borderRadius: 55,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: Colors.surface,
              borderWidth: 2,
              borderColor: Colors.border,
            }}
          >
            <User
              size={60}
              color={Colors.primary}
            />
          </View>

          <Text
            style={{
              fontSize: 28,
              fontWeight: "700",
              marginTop: 24,
              color: Colors.text,
            }}
          >
            Welcome to LifePilot
          </Text>

          <Text
            style={{
              textAlign: "center",
              color: Colors.textSecondary,
              marginTop: 12,
              lineHeight: 22,
            }}
          >
            Login to sync your tasks,
            reminders, documents and
            AI preferences across all
            your devices.
          </Text>
        </View>

        <PrimaryButton
          title="Continue with Google"
          onPress={() =>
            router.push("/auth/login")
          }
        />

        <View style={{ height: 16 }} />

        <PrimaryButton
          title="Login"
          variant="secondary"
          onPress={() =>
            router.push("/auth/login")
          }
        />

        <View style={{ height: 16 }} />

        <PrimaryButton
          title="Create Account"
          variant="outline"
          onPress={() =>
            router.push("/auth/signup")
          }
        />
      </View>
    </Screen>
  );
}

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {/* Header */}
        <Text style={styles.heading}>
          Profile
        </Text>

        {/* Avatar */}
        <View style={styles.avatar}>
          <User
            size={60}
            color={Colors.primary}
          />
        </View>

        {/* Name */}
        <Text style={styles.name}>
          {profile?.full_name || "Welcome"}
        </Text>

        {/* Email */}
        <Text style={styles.email}>
          {user?.email || "Guest User"}
        </Text>

        {/* Menu */}
        <View style={styles.menu}>
          <ProfileMenuItem
            icon={
              <User
                size={22}
                color={Colors.primary}
              />
            }
            title="Personal Information"
            subtitle="Name, photo and account"
            onPress={() =>
              router.push("/profile/personal-information")
            }
          />

          <ProfileMenuItem
            icon={
              <Bell
                size={22}
                color={Colors.warning}
              />
            }
            title="Notifications"
            subtitle="Reminder preferences"
          />

          <ProfileMenuItem
            icon={
              <Bot
                size={22}
                color={Colors.primary}
              />
            }
            title="AI Preferences"
            subtitle="Customize your assistant"
          />

          <ProfileMenuItem
            icon={
              <Moon
                size={22}
                color={Colors.text}
              />
            }
            title="Appearance"
            subtitle="Theme & display"
          />

          <ProfileMenuItem
            icon={
              <Crown
                size={22}
                color="#F5B301"
              />
            }
            title="LifePilot Pro"
            subtitle="Upgrade to Premium"
          />

          <ProfileMenuItem
            icon={
              <Shield
                size={22}
                color={Colors.success}
              />
            }
            title="Privacy & Security"
            subtitle="Password & account"
          />

          <ProfileMenuItem
            icon={
              <Info
                size={22}
                color={Colors.textSecondary}
              />
            }
            title="About LifePilot"
            subtitle="Version & support"
          />

          <ProfileMenuItem
            icon={
              <LogOut
                size={22}
                color={Colors.error}
              />
            }
            title="Logout"
            danger
            onPress={handleLogout}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
  },

  heading: {
    fontSize: 34,
    fontWeight: "800",
    color: Colors.text,
    marginTop: Spacing.md,
  },

  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: Colors.surface,
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 30,
    borderWidth: 2,
    borderColor: Colors.border,
  },

  name: {
    marginTop: 20,
    fontSize: 26,
    fontWeight: "700",
    textAlign: "center",
    color: Colors.text,
  },

  email: {
    marginTop: 6,
    fontSize: Typography.body,
    color: Colors.textSecondary,
    textAlign: "center",
    marginBottom: 32,
  },

  menu: {
    marginTop: 6,
  },
});