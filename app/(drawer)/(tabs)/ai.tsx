import React from "react";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";

import AppHeader from "@/components/navigation/AppHeader";
import ConversationList from "@/components/ai/ConversationList";
import NewChatButton from "@/components/ai/NewChatButton";
import AIQuickActions from "@/components/ai/AIQuickActions";
import Suggestions from "@/components/ai/Suggestions";

import { QuickAction } from "@/constants/ai";
import { useAIStore } from "@/store/aiStore";
import { Colors } from "@/theme";

export default function AIScreen() {
  const {
    conversations,
    clearCurrentConversation,
    setCurrentConversation,
    setPendingPrompt,
  } = useAIStore();

  const handleNewChat = () => {
    clearCurrentConversation();
    router.push("/(drawer)/ai/chat");
  };

  const handleConversationPress = (conversation: any) => {
    setCurrentConversation(conversation.id);
    router.push("/(drawer)/ai/chat");
  };

  const handleQuickAction = (action: QuickAction) => {
    clearCurrentConversation();

    setPendingPrompt(action.prompt);

    router.push("/(drawer)/ai/chat");
  };

  const handleSuggestion = (prompt: string) => {
    clearCurrentConversation();

    setPendingPrompt(prompt);

    router.push("/(drawer)/ai/chat");
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title="LifePilot AI"
        subtitle="Your AI Chief of Staff"
      />

      <ConversationList
        conversations={conversations}
        onConversationPress={handleConversationPress}
        header={
          <NewChatButton onPress={handleNewChat} />
        }
        footer={
          <>
            <AIQuickActions
              onActionPress={handleQuickAction}
            />

            <Suggestions
              onSuggestionPress={handleSuggestion}
            />
          </>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});