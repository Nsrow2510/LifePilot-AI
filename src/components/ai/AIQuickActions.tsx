import React from "react";
import {
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Zap } from "lucide-react-native";

import {
  QUICK_ACTIONS,
  QuickAction,
} from "@/constants/ai";

import AIQuickActionCard from "./AIQuickActionCard";

import { Colors } from "@/theme";

interface Props {
  onActionPress: (action: QuickAction) => void;
}

export default function AIQuickActions({
  onActionPress,
}: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.headingRow}>
        <Zap
          size={18}
          color={Colors.primary}
          strokeWidth={2.2}
        />

        <Text style={styles.heading}>
          Quick Actions
        </Text>
      </View>

      <View style={styles.grid}>
        {QUICK_ACTIONS.map((action) => (
          <View
            key={action.id}
            style={styles.cardWrapper}
          >
            <AIQuickActionCard
              title={action.title}
              icon={action.icon}
              onPress={() =>
                onActionPress(action)
              }
            />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 14,

    // IMPORTANT:
    // aligns section with Recent Chats
    paddingHorizontal: 20,

    marginBottom: 12,
  },

  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  heading: {
    marginLeft: 7,

    fontSize: 20,
    fontWeight: "700",

    color: Colors.text,

    letterSpacing: -0.3,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",

    columnGap: 10,
    rowGap: 10,
  },

  cardWrapper: {
    width: "48%",
  },
});