import React from "react";
import {
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Sparkles } from "lucide-react-native";

import {
  Colors,
  Radius,
 Spacing,
  Typography,
} from "@/theme";

interface AIInsightCardProps {
  insight: string;
}

export default function AIInsightCard({
  insight,
}: AIInsightCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Sparkles
          color={Colors.primary}
          size={22}
        />

        <Text style={styles.title}>
          AI Insight
        </Text>
      </View>

      <Text style={styles.text}>
        {insight}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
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
    color: Colors.text,
    fontSize: Typography.body,
    fontWeight: "700",
  },

  text: {
    color: Colors.textSecondary,
    lineHeight: 24,
    fontSize: Typography.body,
  },
});