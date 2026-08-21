import React from "react";

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Menu } from "lucide-react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  DrawerActions,
  useNavigation,
} from "@react-navigation/native";

import { useAuth } from "@/hooks/useAuth";

import {
  Colors,
  Spacing,
} from "@/theme";

interface AppHeaderProps {
  greeting?: string;
  name?: string;
  date?: string;

  title?: string;
  subtitle?: string;

  showGreeting?: boolean;
  showNotification?: boolean;
  compact?: boolean;
}

export default function AppHeader({
  greeting,
  name,
  date,
  title,
  subtitle,
  showGreeting = false,
  showNotification = true,
  compact = false,
}: AppHeaderProps) {
  const navigation = useNavigation();

  const insets = useSafeAreaInsets();

  const { user } = useAuth();

  /*
   * Get user's first initial.
   *
   * Example:
   * Navneet Kaur -> N
   */
  const fullName =
    user?.user_metadata?.full_name ??
    user?.user_metadata?.name ??
    user?.email ??
    "U";

  const userInitial =
    fullName
      .trim()
      .charAt(0)
      .toUpperCase() || "U";

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: compact
            ? 0
            : insets.top,
        },
      ]}
    >
      {/* Menu + Profile Initial */}

      <View style={styles.topRow}>
        <Pressable
          onPress={() =>
            navigation.dispatch(
              DrawerActions.openDrawer()
            )
          }
          hitSlop={10}
        >
          <Menu
            size={27}
            color={Colors.text}
          />
        </Pressable>

        {showNotification ? (
          <Pressable
            style={styles.avatar}
            hitSlop={6}
          >
            <Text style={styles.avatarText}>
              {userInitial}
            </Text>
          </Pressable>
        ) : (
          <View
            style={styles.avatarPlaceholder}
          />
        )}
      </View>

      {/* Greeting Header */}

      {showGreeting ? (
        <View style={styles.greetingContainer}>
          <Text style={styles.greeting}>
            {greeting}
          </Text>

          <Text style={styles.name}>
            {name}
          </Text>

          <Text style={styles.date}>
            {date}
          </Text>
        </View>
      ) : (
        /* Normal Screen Header */

        <View
          style={[
            styles.titleContainer,
            compact &&
              styles.titleContainerCompact,
          ]}
        >
          <Text style={styles.screenTitle}>
            {title}
          </Text>

          {subtitle ? (
            <Text style={styles.subtitle}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background,
    paddingHorizontal: 0,
    paddingBottom: 8,
  },

  topRow: {
    height: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",

    // position icons closer to the edges
    paddingHorizontal: 0,
  },

  avatar: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: "800",
  },

  avatarPlaceholder: {
    width: 46,
    height: 46,
  },

  titleContainer: {
    marginTop: 24,
    paddingHorizontal: 30,
  },

  titleContainerCompact: {
    marginTop: 8,
  },

  screenTitle: {
    fontSize: 30,
    fontWeight: "800",
    color: Colors.text,
    letterSpacing: -0.6,
  },

  subtitle: {
    marginTop: 3,
    fontSize: 15,
    color: Colors.textSecondary,
  },

  greetingContainer: {
    marginTop: 16,
    paddingHorizontal: 30,
  },

  greeting: {
    fontSize: 18,
    color: Colors.textSecondary,
  },

  name: {
    marginTop: 4,
    fontSize: 32,
    fontWeight: "800",
    color: Colors.text,
  },

  date: {
    marginTop: 6,
    fontSize: 15,
    color: Colors.textSecondary,
  },
});