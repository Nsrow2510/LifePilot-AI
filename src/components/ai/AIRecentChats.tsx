import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { router } from "expo-router";

import {
  ChevronRight,
  MessageSquare,
} from "lucide-react-native";

import { useAIStore } from "@/store/aiStore";

import {
  Colors,
  Radius,
  Spacing,
  Typography,
} from "@/theme";

export default function AIRecentChats() {
  const {
    conversations,
    setCurrentConversation,
  } = useAIStore();

  const openConversation = (id: string) => {
    setCurrentConversation(id);

    router.push("/(drawer)/ai/chat");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>
        Recent Chats
      </Text>

      {conversations.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>
            No conversations yet
          </Text>

          <Text style={styles.emptySubtitle}>
            Start chatting with LifePilot AI to see your
            conversations here.
          </Text>
        </View>
      ) : (
        conversations.map((conversation) => {
          const lastMessage =
            conversation.messages[
              conversation.messages.length - 1
            ];

          return (
            <Pressable
              key={conversation.id}
              style={({ pressed }) => [
                styles.chatCard,
                pressed && styles.chatPressed,
              ]}
              onPress={() =>
                openConversation(conversation.id)
              }
            >
              <View style={styles.leftSection}>
                <View style={styles.iconContainer}>
                  <MessageSquare
                    size={20}
                    color={Colors.primary}
                  />
                </View>

                <View style={styles.content}>
                  <Text
                    style={styles.title}
                    numberOfLines={1}
                  >
                    {conversation.title}
                  </Text>

                  <Text
                    style={styles.preview}
                    numberOfLines={1}
                  >
                    {lastMessage?.content ??
                      "No messages"}
                  </Text>
                </View>
              </View>

              <ChevronRight
                size={20}
                color={Colors.textSecondary}
              />
            </Pressable>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.xl,
  },

  heading: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,

    marginBottom: Spacing.lg,
  },

  emptyState: {
    backgroundColor: Colors.surface,

    borderRadius: Radius.xl,

    padding: Spacing.xl,

    alignItems: "center",

    borderWidth: 1,
    borderColor: Colors.border,
  },

  emptyTitle: {
    fontSize: Typography.body,

    fontWeight: "700",

    color: Colors.text,
  },

  emptySubtitle: {
    marginTop: Spacing.sm,

    textAlign: "center",

    color: Colors.textSecondary,

    fontSize: Typography.small,
  },

  chatCard: {
    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "center",

    backgroundColor: Colors.surface,

    borderRadius: Radius.xl,

    padding: Spacing.lg,

    marginBottom: Spacing.md,

    borderWidth: 1,
    borderColor: Colors.border,

    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4,
    },

    elevation: 3,
  },

  chatPressed: {
    transform: [
      {
        scale: 0.98,
      },
    ],
  },

  leftSection: {
    flexDirection: "row",

    alignItems: "center",

    flex: 1,
  },

  iconContainer: {
    width: 46,
    height: 46,

    borderRadius: 23,

    backgroundColor: `${Colors.primary}15`,

    justifyContent: "center",
    alignItems: "center",

    marginRight: Spacing.md,
  },

  content: {
    flex: 1,
  },

  title: {
    fontSize: Typography.body,

    fontWeight: "700",

    color: Colors.text,
  },

  preview: {
    marginTop: 4,

    fontSize: Typography.small,

    color: Colors.textSecondary,
  },
});