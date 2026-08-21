import React, { useEffect, useRef } from "react";

import {
  FlatList,
  ListRenderItem,
  StyleSheet,
  View,
} from "react-native";

import AIChatBubble from "./AIChatBubble";
import AITypingIndicator from "./AITypingIndicator";

import { AIChatMessage } from "@/types/ai";

interface AIMessageListProps {
  messages: AIChatMessage[];
  isTyping?: boolean;
}

export default function AIMessageList({
  messages,
  isTyping = false,
}: AIMessageListProps) {
  const listRef = useRef<FlatList<AIChatMessage>>(null);

  const scrollToBottom = (animated = true) => {
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated });
    });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const renderItem: ListRenderItem<AIChatMessage> = ({
    item,
  }) => <AIChatBubble message={item} />;

  console.log(
  "AIMessageList Render:",
  messages.length,
  messages.map((m) => m.content)
);

  return (
    <FlatList
      ref={listRef}
      data={messages}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
      onContentSizeChange={() => scrollToBottom()}
      ListFooterComponent={
        isTyping ? (
          <AITypingIndicator />
        ) : (
          <View style={styles.footer} />
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
  },

  footer: {
    height: 24,
  },
});