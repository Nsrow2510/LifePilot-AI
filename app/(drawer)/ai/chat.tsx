import React, {
  useEffect,
  useRef,
} from "react";
import { useTasks } from "@/hooks/useTasks";
import { sendAIMessage } from "@/services/ai/assistant";
import { useAuth } from "@/hooks/useAuth";
import { useAIMemoryStore } from "@/store/aiMemoryStore";
import { getMemoryByKey } from "@/services/supabase/ai/aiMemoryService";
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
  const isTyping = useAIStore(
  (state) => state.isTyping
);

const setTyping = useAIStore(
  (state) => state.setTyping
);

const pendingAIAction = useAIStore(
  (state) => state.pendingAIAction
);

const setPendingAIAction = useAIStore(
  (state) => state.setPendingAIAction
);

const clearPendingAIAction = useAIStore(
  (state) => state.clearPendingAIAction
);

  const { user } = useAuth();

  const {
  tasks,
  addTask,
  toggleTask,
  deleteTask,
  updateTask,
} = useTasks();

 const handleAIAction = async (result: any) => {
  console.log("AI ACTION:", result);

  switch (result.action) {
    case "reply":
      break;

    case "clarify_create_task":
      setPendingAIAction({
        action: "create_task",
        title: result.title,
        description: result.description,
        category: result.category,
        priority: result.priority,
        dueDate: result.dueDate,
        missing: result.missing ?? [],
      });
      break;

    case "create_task":
      await addTask({
        title: result.title ?? "Untitled Task",
        description: result.description ?? "",
        completed: false,
        priority: result.priority ?? "medium",
        category: result.category as any,
        dueDate: result.dueDate ?? undefined,
      });

      clearPendingAIAction();
      break;

    case "complete_task": {
      const task = tasks.find(
        (t) =>
          t.title.toLowerCase() ===
          result.task?.toLowerCase()
      );

      if (task) {
        await toggleTask(task.id);
      }

      break;
    }

    case "delete_task": {
      const task = tasks.find(
        (t) =>
          t.title.toLowerCase() ===
          result.task?.toLowerCase()
      );

      if (task) {
        await deleteTask(task.id);
      }

      break;
    }

    case "update_task": {
      const task = tasks.find(
        (t) =>
          t.title.toLowerCase() ===
          result.task?.toLowerCase()
      );

      if (task) {
        await updateTask(task.id, {
          title: result.title ?? task.title,
          description:
            result.description ?? task.description,
          priority:
            result.priority ?? task.priority,
          category:
            (result.category as any) ??
            task.category,
          dueDate:
            result.dueDate ?? task.dueDate,
        });
      }

      break;
    }

    default:
      console.warn(
        "Unknown AI action:",
        result.action
      );
      break;
  }

  // ------------------------
  // Save Long-Term Memory
  // ------------------------

  if (
  result.memory?.save &&
  user &&
  result.memory.key &&
  result.memory.value &&
  result.memory.summary &&
  result.memory.category
) {
  const { data: existingMemory, error } =
    await getMemoryByKey(
      user.id,
      result.memory.key
    );

  if (error) {
    console.error(error);
    return;
  }

  if (existingMemory) {
    await useAIMemoryStore
      .getState()
      .updateMemory(
        existingMemory.id,
        result.memory.category,
        result.memory.key,
        result.memory.value,
        result.memory.summary,
        result.memory.confidence ?? 100
      );
  } else {
    await createMemory(
      user.id,
      result.memory.category,
      result.memory.key,
      result.memory.value,
      result.memory.summary,
      result.memory.confidence ?? 100
    );
  }
}

};

  const isProcessingPrompt = useRef(false);

  const createMemory = useAIMemoryStore(
  (state) => state.createMemory
);

const memories = useAIMemoryStore(
  (state) => state.memories
);

  const conversations = useAIStore(
  (state) => state.conversations
);

const currentConversationId = useAIStore(
  (state) => state.currentConversationId
);

const pendingPrompt = useAIStore(
  (state) => state.pendingPrompt
);

const createConversation = useAIStore(
  (state) => state.createConversation
);

const sendUserMessage = useAIStore(
  (state) => state.sendUserMessage
);

const sendAssistantMessage = useAIStore(
  (state) => state.sendAssistantMessage
);

const clearPendingPrompt = useAIStore(
  (state) => state.clearPendingPrompt
);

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
  if (!pendingPrompt || !user) return;

  if (isProcessingPrompt.current) return;

  isProcessingPrompt.current = true;

  const startConversation = async () => {
    let conversationId: string | null = null;

    try {
      conversationId = await createConversation(
        user.id,
        pendingPrompt.slice(0, 40)
      );

      clearPendingPrompt();

      await sendUserMessage(
        conversationId,
        pendingPrompt
      );

      setTyping(true);

      const userMessage = pendingAIAction
  ? `
Pending task:

Title:
${pendingAIAction.title ?? ""}

Description:
${pendingAIAction.description ?? ""}

Category:
${pendingAIAction.category ?? ""}

Priority:
${pendingAIAction.priority ?? ""}

Due Date:
${pendingAIAction.dueDate ?? ""}

Missing:
${pendingAIAction.missing.join(", ")}

User replied:

${pendingPrompt}
`
  : pendingPrompt;

const result = await sendAIMessage([
  {
    role: "system",
    content:
      "You are LifePilot AI, an intelligent personal assistant.",
  },
  {
    role: "user",
    content: userMessage,
  },
]);

console.log("Returned from sendAIMessage:", result);

await handleAIAction(result);

await sendAssistantMessage(
  conversationId,
  result.reply
);
    } catch (error) {
      console.error(error);

      if (conversationId) {
        await sendAssistantMessage(
          conversationId,
          "Sorry, something went wrong while contacting the AI."
        );
      }
    } finally {
      setTyping(false);
      isProcessingPrompt.current = false;
    }
  };

  startConversation();
}, [
  pendingPrompt,
  user,
]);

  const handleSend = async (text: string) => {
  if (!user) return;

  let conversationId = currentConversationId;

  try {
    if (!conversationId) {
      conversationId = await createConversation(
        user.id,
        text.slice(0, 40)
      );
    }

    await sendUserMessage(conversationId, text);

    setTyping(true);

    const userMessage = pendingAIAction
  ? `
Pending task:

Title:
${pendingAIAction.title ?? ""}

Description:
${pendingAIAction.description ?? ""}

Category:
${pendingAIAction.category ?? ""}

Priority:
${pendingAIAction.priority ?? ""}

Due Date:
${pendingAIAction.dueDate ?? ""}

Missing:
${pendingAIAction.missing.join(", ")}

User replied:

${text}
`
  : text;

const result = await sendAIMessage([
  {
    role: "system",
    content:
      "You are LifePilot AI, an intelligent personal assistant.",
  },
  {
    role: "user",
    content: userMessage,
  },
]);

await handleAIAction(result);

await sendAssistantMessage(
  conversationId,
  result.reply
);
  } catch (error) {
    console.error(error);

    if (conversationId) {
      await sendAssistantMessage(
        conversationId,
        "Sorry, something went wrong while contacting the AI."
      );
    }
  } finally {
    setTyping(false);
  }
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