import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
} from "react-native";

import { Plus } from "lucide-react-native";

import {
  Colors,
  Typography,
} from "@/theme";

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
        size={20}
        color="#FFFFFF"
        strokeWidth={2.2}
      />

      <Text style={styles.text}>
        New Chat
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 50,

    borderRadius: 16,

    backgroundColor: Colors.primary,

    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",

    marginHorizontal: 20,
    marginTop: 14,
    marginBottom: 8,

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },

    elevation: 3,
  },

  pressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },

  text: {
    marginLeft: 7,
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: Typography.body,
  },
});