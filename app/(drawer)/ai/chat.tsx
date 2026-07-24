import React, { useEffect, useState } from "react";
import { chatWithAI } from "@/services/ai/chat";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";

import AIChatInput from "@/components/ai/AIChatInput";
import AIMessageList from "@/components/ai/AIMessageList";

import { useAIStore } from "@/store/aiStore";

import {
  Colors,
  Spacing,
} from "@/theme";

export default function AIChatScreen() {
  const [isTyping, setIsTyping] = useState(false);

  const {
    conversations,
    currentConversationId,
    pendingPrompt,
    createConversation,
    sendUserMessage,
    sendAssistantMessage,
    clearPendingPrompt,
  } = useAIStore();

  const currentConversation = conversations.find(
    (conversation) =>
      conversation.id === currentConversationId
  );

  const greetingMessage = {
    id: "welcome",
    role: "assistant" as const,
    content:
      "Hi! 👋 I'm LifePilot AI.\n\nI'm your AI Chief of Staff. I can help you plan your day, manage tasks, answer questions, summarize documents, write emails, brainstorm ideas, and much more.\n\nHow can I help you today?",
    timestamp: new Date().toISOString(),
  };

  const messages =
    currentConversation?.messages.length
      ? currentConversation.messages
      : [greetingMessage];

  useEffect(() => {
    if (!pendingPrompt) return;

    const conversationId = createConversation(
      pendingPrompt.slice(0, 40)
    );

    clearPendingPrompt();

    sendUserMessage(conversationId, pendingPrompt);

    setIsTyping(true);

    (async () => {
  try {
    const reply = await chatWithAI([
      {
        role: "system",
        content:
          "You are LifePilot AI, an intelligent personal assistant.",
      },
      {
        role: "user",
        content: pendingPrompt,
      },
    ]);

    sendAssistantMessage(conversationId, reply);
  } catch (error) {
    console.error(error);

    sendAssistantMessage(
      conversationId,
      "Sorry, something went wrong while contacting the AI."
    );
  } finally {
    setIsTyping(false);
  }
})();
  }, [
    pendingPrompt,
    createConversation,
    sendUserMessage,
    sendAssistantMessage,
    clearPendingPrompt,
  ]);

  const handleSend = (text: string) => {
    let conversationId = currentConversationId;

    if (!conversationId) {
      conversationId = createConversation(
        text.slice(0, 40)
      );
    }

    sendUserMessage(conversationId, text);

    setIsTyping(true);

    (async () => {
  try {
    const reply = await chatWithAI([
      {
        role: "system",
        content:
          "You are LifePilot AI, an intelligent personal assistant.",
      },
      {
        role: "user",
        content: text,
      },
    ]);

    sendAssistantMessage(conversationId, reply);
  } catch (error) {
    console.error(error);

    sendAssistantMessage(
      conversationId,
      "Sorry, something went wrong while contacting the AI."
    );
  } finally {
    setIsTyping(false);
  }
})();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === "ios"
          ? "padding"
          : "height"
      }
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
            hitSlop={10}
          >
            <ArrowLeft
              size={24}
              color={Colors.text}
            />
          </Pressable>

          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>
              LifePilot AI
            </Text>

            <Text style={styles.headerSubtitle}>
              Your AI Chief of Staff
            </Text>
          </View>
        </View>

        <View style={styles.messages}>
          <AIMessageList
            messages={messages}
            isTyping={isTyping}
          />
        </View>

        <View style={styles.input}>
          <AIChatInput onSend={handleSend} />
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.background,
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.sm,
  },

  headerContent: {
    flex: 1,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
  },

  headerSubtitle: {
    marginTop: 2,
    fontSize: 13,
    color: Colors.textSecondary,
  },

  messages: {
    flex: 1,
  },

  input: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
});