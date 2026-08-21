import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  Sparkles,
  RefreshCw,
  ArrowRight,
} from "lucide-react-native";

import { Colors } from "@/theme";

interface DailyBriefingCardProps {
  pendingTasks: number;
}

export default function DailyBriefingCard({
  pendingTasks,
}: DailyBriefingCardProps) {
  const taskText =
    pendingTasks === 0
      ? "Your day looks clear. You have no urgent tasks to focus on today."
      : `Your day looks manageable. You have ${pendingTasks} task${
          pendingTasks !== 1 ? "s" : ""
        } to focus on today.`;

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.iconBox}>
          <Sparkles
            size={22}
            color={Colors.primary}
            strokeWidth={2.5}
          />
        </View>

        <Text style={styles.title}>
          AI DAILY BRIEF
        </Text>

        <Pressable
          style={styles.refreshButton}
          hitSlop={8}
        >
          <RefreshCw
            size={23}
            color="#FFFFFF"
            strokeWidth={2}
          />
        </Pressable>
      </View>

      {/* Brief */}
      <Text style={styles.body}>
        {taskText}
      </Text>

      {/* Details */}
      <Pressable
        style={styles.detailsButton}
        hitSlop={8}
      >
        <Text style={styles.detailsText}>
          View details
        </Text>

        <ArrowRight
          size={22}
          color="#FFFFFF"
          strokeWidth={2}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.primary,

    borderRadius: 28,

    paddingHorizontal: 26,
    paddingTop: 24,
    paddingBottom: 22,

    marginTop: 8,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",

    minHeight: 48,
  },

  iconBox: {
    width: 48,
    height: 48,

    borderRadius: 15,

    backgroundColor: "#FFFFFF",

    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    flex: 1,

    marginLeft: 14,

    color: "#FFFFFF",

    fontSize: 17,
    fontWeight: "800",

    letterSpacing: 1,
  },

  refreshButton: {
    width: 38,
    height: 38,

    justifyContent: "center",
    alignItems: "center",
  },

  body: {
    marginTop: 17,

    color: "#FFFFFF",

    fontSize: 18,
    fontWeight: "500",

    lineHeight: 29,
  },

  detailsButton: {
    flexDirection: "row",
    alignItems: "center",

    alignSelf: "flex-start",

    marginTop: 22,
  },

  detailsText: {
    color: "#FFFFFF",

    fontSize: 17,
    fontWeight: "800",

    marginRight: 8,
  },
});