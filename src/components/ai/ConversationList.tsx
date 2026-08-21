import React from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { AIConversation } from "@/store/aiStore";
import {
  Colors,
  Spacing,
  Typography,
} from "@/theme";

import ConversationCard from "./ConversationCard";

interface Props {
  conversations: AIConversation[];
  onConversationPress: (
    conversation: AIConversation
  ) => void;

  scrollEnabled?: boolean;
}

export default function ConversationList({
  conversations,
  onConversationPress,
  scrollEnabled = false,
}: Props) {
  if (conversations.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>
          No conversations yet
        </Text>

        <Text style={styles.emptySubtitle}>
          Start your first conversation
          with LifePilot AI.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={conversations}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <ConversationCard
          conversation={item}
          onPress={() =>
            onConversationPress(item)
          }
        />
      )}
      scrollEnabled={scrollEnabled}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },

  emptyContainer: {
    paddingVertical: 40,
    paddingHorizontal: Spacing.xl,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,
  },

  emptySubtitle: {
    marginTop: 8,
    textAlign: "center",
    color: Colors.textSecondary,
    fontSize: Typography.body,
    lineHeight: 22,
  },
});