import React from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
} from "react-native";

import { DrawerContentScrollView } from "@react-navigation/drawer";
import { useRouter, usePathname } from "expo-router";

import { Colors, Spacing } from "@/theme";
import { drawerItems } from "@/navigation/drawerItems";

export default function CustomDrawerContent() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <DrawerContentScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View>
        <View style={styles.header}>
          <Text style={styles.title}>
            LifePilot AI
          </Text>

          <Text style={styles.subtitle}>
            Your AI Chief of Staff
          </Text>
        </View>

        <View style={styles.divider} />

        {drawerItems.map((item) => {
          const Icon = item.icon;

          const route =
            item.name === "(tabs)"
              ? "/home"
              : `/${item.name}`;

          const active =
            pathname === route ||
            (route === "/home" &&
              pathname.includes("/home"));

          return (
            <Pressable
              key={item.name}
              style={[
                styles.item,
                active && styles.activeItem,
              ]}
              onPress={() => router.push(route as any)}
            >
              <Icon
                size={24}
                color={
                  active
                    ? Colors.primary
                    : Colors.textSecondary
                }
              />

              <Text
                style={[
                  styles.label,
                  active && styles.activeLabel,
                ]}
              >
                {item.title}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View>
        <View style={styles.divider} />

        <Text style={styles.version}>
          Version 1.0
        </Text>
      </View>
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    paddingVertical: Spacing.lg,
  },

  header: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
  },

  title: {
    fontSize: 32,
    fontWeight: "800",
    color: Colors.text,
  },

  subtitle: {
    marginTop: 6,
    fontSize: 16,
    color: Colors.textSecondary,
  },

  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.lg,
  },

  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    paddingVertical: 16,
    marginHorizontal: 12,
    borderRadius: 18,
  },

  activeItem: {
    backgroundColor: "#EEF2FF",
  },

  label: {
    marginLeft: 18,
    fontSize: 17,
    fontWeight: "600",
    color: Colors.text,
  },

  activeLabel: {
    color: Colors.primary,
  },

  version: {
    paddingHorizontal: Spacing.xl,
    color: Colors.textSecondary,
    fontSize: 14,
  },
});