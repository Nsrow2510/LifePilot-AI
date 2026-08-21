import React, { useMemo, useState } from "react";
import { router } from "expo-router";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  Pressable,
  View,
} from "react-native";

import { ArrowLeft } from "lucide-react-native";

import ConversationList from "@/components/ai/ConversationList";
import ConversationSearch from "@/components/ai/ConversationSearch";

import {
  useAIStore,
  AIConversation,
} from "@/store/aiStore";

import {
  Colors,
  Spacing,
} from "@/theme";

export default function AIHistoryScreen() {
  const conversations = useAIStore(
    (state) => state.conversations
  );

  const setCurrentConversation = useAIStore(
    (state) => state.setCurrentConversation
  );

  const [search, setSearch] = useState("");

  const filteredConversations = useMemo(() => {
    if (!search.trim()) {
      return conversations;
    }

    const query = search.toLowerCase();

    return conversations.filter((conversation) => {
      return (
        conversation.title
          .toLowerCase()
          .includes(query) ||

        conversation.lastMessage
          ?.toLowerCase()
          .includes(query)
      );
    });
  }, [search, conversations]);

  const handleConversationPress = (
    conversation: AIConversation
  ) => {
    setCurrentConversation(conversation.id);

    router.push("/(drawer)/ai/chat");
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <ArrowLeft
            size={24}
            color={Colors.text}
          />
        </Pressable>

        <Text style={styles.title}>
          Chats
        </Text>
      </View>

      <ConversationSearch
        value={search}
        onChangeText={setSearch}
      />

      <ConversationList
        conversations={filteredConversations}
        onConversationPress={
          handleConversationPress
        }
        scrollEnabled
      />
    </SafeAreaView>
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
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.sm,
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    color: Colors.text,
  },
});