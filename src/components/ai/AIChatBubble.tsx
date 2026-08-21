import React from "react";
import {
  StyleSheet,
  View,
} from "react-native";

import Markdown from "react-native-markdown-display";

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
        <Markdown
          style={{
            body: {
              color: isUser
                ? "#FFFFFF"
                : Colors.text,
              fontSize: Typography.body,
              lineHeight: 24,
              margin: 0,
            },

            paragraph: {
              marginTop: 0,
              marginBottom: 10,
            },

            heading1: {
              fontSize: 22,
              fontWeight: "700",
              color: isUser
                ? "#FFFFFF"
                : Colors.text,
            },

            heading2: {
              fontSize: 20,
              fontWeight: "700",
              color: isUser
                ? "#FFFFFF"
                : Colors.text,
            },

            heading3: {
              fontSize: 18,
              fontWeight: "700",
              color: isUser
                ? "#FFFFFF"
                : Colors.text,
            },

            bullet_list: {
              marginVertical: 6,
            },

            ordered_list: {
              marginVertical: 6,
            },

            list_item: {
              color: isUser
                ? "#FFFFFF"
                : Colors.text,
            },

            strong: {
              fontWeight: "700",
              color: isUser
                ? "#FFFFFF"
                : Colors.text,
            },
          }}
        >
          {message.content}
        </Markdown>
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
});