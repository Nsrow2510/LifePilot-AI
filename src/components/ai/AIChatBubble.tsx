import React from "react";
import {
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Bot, User } from "lucide-react-native";

import { AIChatMessage } from "@/types/ai";

import {
  Colors,
  Radius,
  Spacing,
  Typography,
} from "@/theme";

interface AIChatBubbleProps {
  message: AIChatMessage;
}

export default function AIChatBubble({
  message,
}: AIChatBubbleProps) {
  const isUser = message.role === "user";

  return (
    <View
      style={[
        styles.container,
        isUser
          ? styles.userContainer
          : styles.aiContainer,
      ]}
    >
      {!isUser && (
        <View style={styles.avatar}>
          <Bot
            size={18}
            color={Colors.primary}
          />
        </View>
      )}

      <View
        style={[
          styles.bubble,
          isUser
            ? styles.userBubble
            : styles.aiBubble,
        ]}
      >
        <Text
          style={[
            styles.message,
            isUser && styles.userMessage,
          ]}
        >
          {message.content}
        </Text>

        <Text style={styles.timestamp}>
          {message.timestamp}
        </Text>
      </View>

      {isUser && (
        <View style={styles.avatar}>
          <User
            size={18}
            color={Colors.primary}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    marginBottom: Spacing.lg,
    alignItems: "flex-end",
  },

  aiContainer: {
    justifyContent: "flex-start",
  },

  userContainer: {
    justifyContent: "flex-end",
  },

  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,

    backgroundColor: Colors.surface,

    justifyContent: "center",
    alignItems: "center",

    borderWidth: 1,
    borderColor: Colors.border,

    marginHorizontal: Spacing.sm,
  },

  bubble: {
    maxWidth: "75%",
    padding: Spacing.md,
    borderRadius: Radius.xl,
  },

  aiBubble: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderTopLeftRadius: 8,
  },

  userBubble: {
    backgroundColor: Colors.primary,
    borderTopRightRadius: 8,
  },

  message: {
    fontSize: Typography.body,
    lineHeight: 24,
    color: Colors.text,
  },

  userMessage: {
    color: "#FFFFFF",
  },

  timestamp: {
    marginTop: 8,
    fontSize: 12,
    color: Colors.textSecondary,
    alignSelf: "flex-end",
  },
});