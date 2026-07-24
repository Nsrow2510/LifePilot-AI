import React from "react";
import {
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  Colors,
  Radius,
  Spacing,
  Typography,
} from "@/theme";

interface GreetingCardProps {
  name: string;
}

export default function GreetingCard({
  name,
}: GreetingCardProps) {
  const hour = new Date().getHours();

  let greeting = "Good Evening";

  if (hour < 12) greeting = "Good Morning";
  else if (hour < 18) greeting = "Good Afternoon";

  return (
    <View style={styles.card}>
      <Text style={styles.greeting}>
        {greeting} 👋
      </Text>

      <Text style={styles.name}>
        {name}
      </Text>

      <Text style={styles.subtitle}>
        Here's your productivity overview for today.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
  },

  greeting: {
    color: "#FFFFFF",
    fontSize: Typography.h3,
    fontWeight: "600",
  },

  name: {
    marginTop: Spacing.sm,
    color: "#FFFFFF",
    fontSize: Typography.h1,
    fontWeight: "700",
  },

  subtitle: {
    marginTop: Spacing.md,
    color: "#E2E8F0",
    fontSize: Typography.body,
  },
});