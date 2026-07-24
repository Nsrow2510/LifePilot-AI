import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
} from "react-native";
import { Plus } from "lucide-react-native";

import { Colors, Spacing, Typography } from "@/theme";

interface Props {
  onPress: () => void;
}

export default function NewChatButton({
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
      ]}
    >
      <Plus
        size={22}
        color="#fff"
      />

      <Text style={styles.text}>
        New Chat
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 56,

    borderRadius: 18,

    backgroundColor: Colors.primary,

    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",

    marginBottom: Spacing.lg,

    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 5,
    },

    elevation: 5,
  },

  pressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.95,
  },

  text: {
    marginLeft: 8,
    color: "#fff",
    fontWeight: "700",
    fontSize: Typography.body,
  },
});