import React from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { AIConversation } from "@/store/aiStore";
import { Colors, Spacing, Typography } from "@/theme";

import ConversationCard from "./ConversationCard";

interface Props {
  conversations: AIConversation[];
  onConversationPress: (conversation: AIConversation) => void;

  header?: React.ReactElement;
  footer?: React.ReactElement;
}

export default function ConversationList({
  conversations,
  onConversationPress,
  header,
  footer,
}: Props) {
  return (
    <FlatList
      data={conversations}
      keyExtractor={(item) => item.id}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <>
          {header}

          <Text style={styles.heading}>
            Recent Conversations
          </Text>

          {conversations.length === 0 && (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>
                No conversations yet
              </Text>

              <Text style={styles.emptySubtitle}>
                Start a new chat with LifePilot AI.
              </Text>
            </View>
          )}
        </>
      }
      renderItem={({ item }) => (
        <ConversationCard
          conversation={item}
          onPress={() => onConversationPress(item)}
        />
      )}
      ListFooterComponent={
        conversations.length > 0 ? (
          <View style={styles.footer}>
            {footer}
          </View>
        ) : (
          footer
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: 120,
  },

  heading: {
    fontSize: Typography.h3,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Spacing.md,
    marginTop: Spacing.lg,
  },

  footer: {
    marginTop: Spacing.xl,
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: Spacing.xl,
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
  },
});