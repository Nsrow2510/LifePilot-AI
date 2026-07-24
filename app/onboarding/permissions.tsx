import React from "react";
import {
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import {
  Bell,
  Calendar,
  Mail,
} from "lucide-react-native";

import {
  Screen,
  Card,
  PrimaryButton,
} from "@/components";

import {
  Colors,
  Spacing,
  Typography,
} from "@/theme";

export default function PermissionsScreen() {
  return (
    <Screen>
      <View style={styles.container}>

        <Text style={styles.title}>
          Permissions
        </Text>

        <Text style={styles.subtitle}>
          LifePilot works best when it can help you stay organized.
        </Text>

        <Card>
          <View style={styles.item}>
            <Calendar color={Colors.primary} size={24} />
            <View style={styles.textContainer}>
              <Text style={styles.itemTitle}>Calendar</Text>
              <Text style={styles.itemDescription}>
                Manage and remind you about upcoming events.
              </Text>
            </View>
          </View>
        </Card>

        <Card>
          <View style={styles.item}>
            <Bell color={Colors.primary} size={24} />
            <View style={styles.textContainer}>
              <Text style={styles.itemTitle}>Notifications</Text>
              <Text style={styles.itemDescription}>
                Receive reminders and important updates.
              </Text>
            </View>
          </View>
        </Card>

        <Card>
          <View style={styles.item}>
            <Mail color={Colors.primary} size={24} />
            <View style={styles.textContainer}>
              <Text style={styles.itemTitle}>Email</Text>
              <Text style={styles.itemDescription}>
                Connect Gmail or Outlook later for AI assistance.
              </Text>
            </View>
          </View>
        </Card>

        <PrimaryButton
          title="Continue"
          onPress={() => router.push("/onboarding/finish")}
        />

      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    gap: Spacing.lg,
  },

  title: {
    fontSize: Typography.h1,
    fontWeight: "700",
    color: Colors.text,
    textAlign: "center",
  },

  subtitle: {
    textAlign: "center",
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
    fontSize: Typography.body,
  },

  item: {
    flexDirection: "row",
    alignItems: "center",
  },

  textContainer: {
    marginLeft: Spacing.md,
    flex: 1,
  },

  itemTitle: {
    fontSize: Typography.body,
    fontWeight: "600",
    color: Colors.text,
  },

  itemDescription: {
    marginTop: 4,
    color: Colors.textSecondary,
    fontSize: Typography.caption,
  },
});