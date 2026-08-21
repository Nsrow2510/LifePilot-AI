import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { LucideIcon } from "lucide-react-native";

import { Colors } from "@/theme";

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
        <Icon
          size={20}
          color={Colors.primary}
          strokeWidth={2}
        />
      </View>

      <Text
        numberOfLines={1}
        style={styles.title}
      >
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 68,

    backgroundColor: Colors.surface,

    borderRadius: 14,

    borderWidth: 1,
    borderColor: Colors.border,

    flexDirection: "row",
    alignItems: "center",

    paddingHorizontal: 12,

    shadowColor: "#000",
    shadowOpacity: 0.02,
    shadowRadius: 4,
    shadowOffset: {
      width: 0,
      height: 2,
    },

    elevation: 1,
  },

  pressed: {
    opacity: 0.8,

    transform: [
      {
        scale: 0.98,
      },
    ],
  },

  iconContainer: {
    width: 36,
    height: 36,

    borderRadius: 10,

    justifyContent: "center",
    alignItems: "center",

    backgroundColor: Colors.primary + "10",

    marginRight: 10,
  },

  title: {
    flex: 1,

    fontSize: 14,
    fontWeight: "600",

    color: Colors.text,

    letterSpacing: -0.15,
  },
});