import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { LucideIcon } from "lucide-react-native";

import { Colors, Spacing, Typography } from "@/theme";

interface Props {
  title: string;
  icon: LucideIcon;
  onPress: () => void;
}

export default function AIQuickActionCard({
  title,
  icon: Icon,
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.iconContainer}>
        <Icon size={30} color={Colors.primary} />
      </View>

      <Text numberOfLines={2} style={styles.title}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 130,

    backgroundColor: Colors.surface,

    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,

    justifyContent: "center",
    alignItems: "center",

    paddingHorizontal: Spacing.md,

    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 5,
    },

    elevation: 4,
  },

  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },

  iconContainer: {
    width: 58,
    height: 58,
    borderRadius: 29,

    justifyContent: "center",
    alignItems: "center",

    backgroundColor: Colors.primary + "15",

    marginBottom: 12,
  },

  title: {
    textAlign: "center",

    fontSize: 15,
    fontWeight: "600",

    color: Colors.text,

    lineHeight: 20,
  },
});