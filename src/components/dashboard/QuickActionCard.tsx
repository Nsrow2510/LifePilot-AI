import React from "react";
import {
  Pressable,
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

interface QuickActionCardProps {
  title: string;
  icon: React.ReactNode;
  onPress: () => void;
}

export default function QuickActionCard({
  title,
  icon,
  onPress,
}: QuickActionCardProps) {
  return (
    <Pressable
      style={styles.card}
      onPress={onPress}
    >
      <View>{icon}</View>

      <Text style={styles.title}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginHorizontal: 4,
  },

  title: {
    marginTop: Spacing.sm,
    color: Colors.text,
    fontWeight: "600",
    fontSize: Typography.caption,
  },
});