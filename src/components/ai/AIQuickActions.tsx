import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { QUICK_ACTIONS, QuickAction } from "@/constants/ai";
import AIQuickActionCard from "./AIQuickActionCard";

import { Colors, Spacing, Typography } from "@/theme";

interface Props {
  onActionPress: (action: QuickAction) => void;
}

export default function AIQuickActions({
  onActionPress,
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>⚡ Quick Actions</Text>

      <View style={styles.grid}>
        {QUICK_ACTIONS.map((action) => (
          <View
            key={action.id}
            style={styles.cardWrapper}
          >
            <AIQuickActionCard
              title={action.title}
              icon={action.icon}
              onPress={() => onActionPress(action)}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
  },

  heading: {
  fontSize: Typography.h3,
  fontWeight: "700",
  color: Colors.text,
  marginBottom: Spacing.lg,
},

  grid: {
  flexDirection: "row",
  flexWrap: "wrap",
  justifyContent: "space-between",
},

cardWrapper: {
  width: "48%",
  marginBottom: Spacing.md,
},
});