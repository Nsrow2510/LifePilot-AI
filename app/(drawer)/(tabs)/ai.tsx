import React, { useEffect } from "react";
import { useAIMemoryStore } from "@/store/aiMemoryStore";
import { router } from "expo-router";
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  ScrollView,
} from "react-native";

import AppHeader from "@/components/navigation/AppHeader";
import ConversationList from "@/components/ai/ConversationList";
import NewChatButton from "@/components/ai/NewChatButton";
import AIQuickActions from "@/components/ai/AIQuickActions";
import Suggestions from "@/components/ai/Suggestions";
import ConversationCard from "@/components/ai/ConversationCard";

import {
  Screen,
  PrimaryButton,
} from "@/components";

import {
  User,
  ChevronRight,
} from "lucide-react-native";

import { QuickAction } from "@/constants/ai";
import { useAIStore, AIConversation } from "@/store/aiStore";
import { useAuth } from "@/hooks/useAuth";
import { signInWithGoogle } from "@/services/supabase/auth";

import { Colors } from "@/theme";

export default function AIScreen() {
  const { user, loading } = useAuth();

  const conversations = useAIStore(
    (state) => state.conversations
  );

  const loadConversations = useAIStore(
    (state) => state.loadConversations
  );

  const loadMemories = useAIMemoryStore(
  (state) => state.loadMemories
);

  const clearCurrentConversation = useAIStore(
    (state) => state.clearCurrentConversation
  );

  const setCurrentConversation = useAIStore(
    (state) => state.setCurrentConversation
  );

  const setPendingPrompt = useAIStore(
    (state) => state.setPendingPrompt
  );

  useEffect(() => {
  if (!user) return;

  const loadData = async () => {
    await Promise.all([
      loadConversations(user.id),
      loadMemories(user.id),
    ]);
  };

  loadData();
}, [
  user,
  loadConversations,
  loadMemories,
]);

  const recentConversations = conversations.slice(0, 5);

  async function handleGoogleSignIn() {
    try {
      const success = await signInWithGoogle();

      if (success) {
        router.replace("/(drawer)/(tabs)/ai");
      }
    } catch (error) {
      console.log(error);
    }
  }

  if (loading) {
  return (
    <Screen>
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text>Loading...</Text>
      </View>
    </Screen>
  );
}

  if (!user) {
    return (
      <Screen>
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            paddingHorizontal: 24,
          }}
        >
          <View
            style={{
              alignItems: "center",
              marginBottom: 40,
            }}
          >
            <View
              style={{
                width: 110,
                height: 110,
                borderRadius: 55,
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: Colors.surface,
                borderWidth: 2,
                borderColor: Colors.border,
              }}
            >
              <User
                size={60}
                color={Colors.primary}
              />
            </View>

            <Text
              style={{
                fontSize: 28,
                fontWeight: "700",
                marginTop: 24,
                color: Colors.text,
              }}
            >
              LifePilot AI
            </Text>

            <Text
              style={{
                textAlign: "center",
                color: Colors.textSecondary,
                marginTop: 12,
                lineHeight: 22,
              }}
            >
              Sign in to start AI conversations,
              save chat history and receive
              personalized assistance.
            </Text>
          </View>

          <PrimaryButton
            title="Continue with Google"
            onPress={handleGoogleSignIn}
          />

          <View style={{ height: 16 }} />

          <PrimaryButton
            title="Login"
            variant="secondary"
            onPress={() =>
              router.push("/auth/login")
            }
          />

          <View style={{ height: 16 }} />

          <PrimaryButton
            title="Create Account"
            variant="outline"
            onPress={() =>
              router.push("/auth/signup")
            }
          />
        </View>
      </Screen>
    );
  }

  const handleNewChat = () => {
    clearCurrentConversation();
    router.push("/(drawer)/ai/chat");
  };

  const handleConversationPress = (
    conversation: AIConversation
  ) => {
    setCurrentConversation(conversation.id);
    router.push("/(drawer)/ai/chat");
  };

  const handleQuickAction = (
    action: QuickAction
  ) => {
    clearCurrentConversation();
    setPendingPrompt(action.prompt);
    router.push("/(drawer)/ai/chat");
  };

  const handleSuggestion = (
    prompt: string
  ) => {
    clearCurrentConversation();
    setPendingPrompt(prompt);
    router.push("/(drawer)/ai/chat");
  };

  const handleSeeAll = () => {
    router.push("/(drawer)/ai/history");
  };

  return (
  <View style={styles.container}>
    <AppHeader
      title="LifePilot AI"
      subtitle="Your AI Chief of Staff"
    />

    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      <NewChatButton
        onPress={handleNewChat}
      />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          Recent Chats
        </Text>

        <Pressable
          onPress={handleSeeAll}
          style={styles.seeAllButton}
        >
          <Text style={styles.seeAllText}>
            See All
          </Text>

          <ChevronRight
            size={16}
            color={Colors.primary}
          />
        </Pressable>
      </View>

      <View style={styles.recentChats}>
        {recentConversations.length === 0 ? (
          <Text style={styles.emptyText}>
            No conversations yet
          </Text>
        ) : (
          recentConversations.map((conversation) => (
            <ConversationCard
              key={conversation.id}
              conversation={conversation}
              onPress={() =>
                handleConversationPress(
                  conversation
                )
              }
            />
          ))
        )}
      </View>

      <AIQuickActions
        onActionPress={
          handleQuickAction
        }
      />

      <Suggestions
        onSuggestionPress={
          handleSuggestion
        }
      />
    </ScrollView>
  </View>
);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  content: {
  paddingBottom: 120,
},

  sectionHeader: {
    marginTop: 20,
    marginHorizontal: 20,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,
  },

  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
  },

  seeAllText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.primary,
    marginRight: 2,
  },

  recentChats: {
  paddingHorizontal: 20,
},

emptyText: {
  color: Colors.textSecondary,
  textAlign: "center",
  marginVertical: 24,
},
});