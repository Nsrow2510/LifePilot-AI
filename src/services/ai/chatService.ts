import { chatWithAI, ChatMessage } from "./chat";

import {
  createConversation,
  updateLastMessage,
} from "@/services/supabase/ai/aiConversationService";

import {
  addMessage,
} from "@/services/supabase/ai/aiMessageService";

interface SendMessageParams {
  userId: string;
  conversationId?: string;
  message: string;
}

export async function sendMessage({
  userId,
  conversationId,
  message,
}: SendMessageParams) {
  let currentConversationId = conversationId;

  // Create conversation if needed
  if (!currentConversationId) {
    const { data, error } = await createConversation(
      userId,
      message.slice(0, 40)
    );

    if (error || !data) {
      throw error ?? new Error("Failed to create conversation");
    }

    currentConversationId = data.id;
  }

  // Save user message
  const userResult = await addMessage(
    currentConversationId,
    "user",
    message
  );

  if (userResult.error) {
    throw userResult.error;
  }

  // Call AI
  const reply = await chatWithAI([
    {
      role: "system",
      content:
        "You are LifePilot AI, an intelligent personal assistant.",
    },
    {
      role: "user",
      content: message,
    },
  ]);

  // Save assistant message
  const assistantResult = await addMessage(
    currentConversationId,
    "assistant",
    reply
  );

  if (assistantResult.error) {
    throw assistantResult.error;
  }

  // Update preview
  await updateLastMessage(
    currentConversationId,
    reply
  );

  return {
    conversationId: currentConversationId,
    reply,
  };
}