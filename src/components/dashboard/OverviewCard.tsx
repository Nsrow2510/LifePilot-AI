import React from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  CheckSquare,
  CircleCheckBig,
  TriangleAlert,
  CalendarDays,
} from "lucide-react-native";

import { Colors, Spacing, Typography } from "@/theme";

interface OverviewCardProps {
  totalTasks: number;
  pendingTasks: number;
  completedTasks: number;
  highPriorityTasks: number;
}

const Item = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) => (
  <View style={styles.row}>
    <View style={styles.left}>
      {icon}
      <Text style={styles.label}>{label}</Text>
    </View>

    <Text style={styles.value}>{value}</Text>
  </View>
);

export default function OverviewCard({
  totalTasks,
  pendingTasks,
  completedTasks,
  highPriorityTasks,
}: OverviewCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Today's Overview</Text>

      <Item
        icon={<CheckSquare color={Colors.primary} size={20} />}
        label="Total Tasks"
        value={totalTasks}
      />

      <Item
        icon={<CalendarDays color={Colors.primary} size={20} />}
        label="Pending"
        value={pendingTasks}
      />

      <Item
        icon={<CircleCheckBig color={Colors.primary} size={20} />}
        label="Completed"
        value={completedTasks}
      />

      <Item
        icon={<TriangleAlert color={Colors.primary} size={20} />}
        label="High Priority"
        value={highPriorityTasks}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  title: {
    fontSize: Typography.h3,
    fontWeight: "700",
    marginBottom: Spacing.lg,
    color: Colors.text,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },

  left: {
    flexDirection: "row",
    alignItems: "center",
  },

  label: {
    marginLeft: Spacing.md,
    fontSize: Typography.body,
    color: Colors.text,
  },

  value: {
    fontSize: Typography.h3,
    fontWeight: "700",
    color: Colors.primary,
  },
});