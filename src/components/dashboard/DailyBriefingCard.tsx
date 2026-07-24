import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Sparkles } from "lucide-react-native";

import { Colors, Spacing, Typography } from "@/theme";

interface DailyBriefingCardProps {
  pendingTasks: number;
}

export default function DailyBriefingCard({
  pendingTasks,
}: DailyBriefingCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Sparkles
          size={20}
          color={Colors.primary}
        />

        <Text style={styles.title}>
          Daily Briefing
        </Text>
      </View>

      <Text style={styles.body}>
        Good morning, Navneet. You have{" "}
        <Text style={styles.bold}>
          {pendingTasks} pending task
          {pendingTasks !== 1 ? "s" : ""}
        </Text>{" "}
        today.
      </Text>

      <Text style={styles.tip}>
        {pendingTasks === 0
          ? "🎉 You're all caught up!"
          : "💡 Finish your highest priority task first."}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },

  title: {
    marginLeft: Spacing.sm,
    fontSize: Typography.h3,
    fontWeight: "700",
    color: Colors.text,
  },

  body: {
    fontSize: Typography.body,
    color: Colors.text,
    lineHeight: 24,
  },

  bold: {
    fontWeight: "700",
  },

  tip: {
    marginTop: Spacing.md,
    color: Colors.primary,
    fontWeight: "600",
  },
});