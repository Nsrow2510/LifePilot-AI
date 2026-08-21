import { create } from "zustand";

import {
  createConversation as createConversationInDB,
  getConversations,
  renameConversation as renameConversationInDB,
  deleteConversation as deleteConversationFromDB,
} from "@/services/supabase/ai/aiConversationService";

import {
  addMessage,
  getMessages,
} from "@/services/supabase/ai/aiMessageService";

import { AIChatMessage } from "@/types/ai";

export interface AIConversation {
  id: string;
  title: string;
  lastMessage?: string | null;
  messages: AIChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface PendingAIAction {
  action: "create_task";

  title?: string;

  description?: string;

  category?: string;

  priority?: "low" | "medium" | "high";

  dueDate?: string | null;

  missing: string[];
}

interface AIStore {
  
  conversations: AIConversation[];

  currentConversationId: string | null;

  pendingPrompt: string | null;

  pendingAIAction: PendingAIAction | null;

  isTyping: boolean;

  loadConversations: (
    userId: string
  ) => Promise<void>;

  createConversation: (
    userId: string,
    title?: string
  ) => Promise<string>;

  setCurrentConversation: (
    id: string | null
  ) => void;

  clearCurrentConversation: () => void;

  setPendingPrompt: (
    prompt: string | null
  ) => void;

  clearPendingPrompt: () => void;

  setPendingAIAction: (
  action: PendingAIAction | null
) => void;

clearPendingAIAction: () => void;

  setTyping: (
    typing: boolean
  ) => void;

  sendUserMessage: (
    conversationId: string,
    text: string
  ) => Promise<void>;

  sendAssistantMessage: (
    conversationId: string,
    text: string
  ) => Promise<void>;

  renameConversation: (
    conversationId: string,
    title: string
  ) => Promise<void>;

  deleteConversation: (
    conversationId: string
  ) => Promise<void>;

  clear: () => void;
}

export const useAIStore = create<AIStore>()((set) => ({

  conversations: [],

  currentConversationId: null,

  pendingPrompt: null,

  pendingAIAction: null,

  isTyping: false,

  loadConversations: async (userId) => {

    const { data, error } =
      await getConversations(userId);

    if (error) {
      console.error(error);
      return;
    }

    const conversations = await Promise.all(

      (data ?? []).map(async (conversation) => {

        const {
          data: messages,
        } = await getMessages(
          conversation.id
        );

        return {

          id: conversation.id,

          title: conversation.title,

          lastMessage:
            conversation.last_message,

          messages:
            (messages ?? []).map((message) => ({
              id: message.id,
              role: message.role,
              content: message.content,
              timestamp:
                message.created_at,
            })),

          createdAt: new Date(
            conversation.created_at
          ).getTime(),

          updatedAt: new Date(
            conversation.updated_at
          ).getTime(),

        };

      })

    );

    set({
      conversations,
    });

  },

  createConversation: async (
    userId,
    title = "New Chat"
  ) => {

    const {
      data,
      error,
    } = await createConversationInDB(
      userId,
      title
    );

    if (error || !data) {
      throw (
        error ??
        new Error(
          "Failed to create conversation"
        )
      );
    }

    const conversation: AIConversation = {

      id: data.id,

      title: data.title,

      lastMessage: data.last_message,

      messages: [],

      createdAt: new Date(
        data.created_at
      ).getTime(),

      updatedAt: new Date(
        data.updated_at
      ).getTime(),

    };

    set((state) => ({

      conversations: [
        conversation,
        ...state.conversations,
      ],

      currentConversationId:
        conversation.id,

    }));

    return conversation.id;

  },

  setCurrentConversation: (id) =>
    set({
      currentConversationId: id,
    }),

  clearCurrentConversation: () =>
    set({
      currentConversationId: null,
    }),

  setPendingPrompt: (prompt) =>
    set({
      pendingPrompt: prompt,
    }),

  clearPendingPrompt: () =>
    set({
      pendingPrompt: null,
    }),

    setPendingAIAction: (action) =>
  set({
    pendingAIAction: action,
  }),

clearPendingAIAction: () =>
  set({
    pendingAIAction: null,
  }),

  setTyping: (typing) =>
    set({
      isTyping: typing,
    }),  sendUserMessage: async (
    conversationId,
    text
  ) => {

    const { data, error } = await addMessage(
      conversationId,
      "user",
      text
    );

    if (error || !data) {
      console.error(error);
      return;
    }

    set((state) => ({
      conversations: state.conversations.map(
        (conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                lastMessage: text,
                updatedAt: Date.now(),
                messages: [
                  ...conversation.messages,
                  {
                    id: data.id,
                    role: "user",
                    content: text,
                    timestamp: data.created_at,
                  },
                ],
              }
            : conversation
      ),
    }));

  },

  sendAssistantMessage: async (
    conversationId,
    text
  ) => {

    const { data, error } = await addMessage(
      conversationId,
      "assistant",
      text
    );

    if (error || !data) {
      console.error(error);
      return;
    }

    set((state) => ({
      conversations: state.conversations.map(
        (conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                lastMessage: text,
                updatedAt: Date.now(),
                messages: [
                  ...conversation.messages,
                  {
                    id: data.id,
                    role: "assistant",
                    content: text,
                    timestamp: data.created_at,
                  },
                ],
              }
            : conversation
      ),
    }));

  },

  renameConversation: async (
    conversationId,
    title
  ) => {

    const error =
      await renameConversationInDB(
        conversationId,
        title
      );

    if (error) {
      console.error(error);
      return;
    }

    set((state) => ({
      conversations: state.conversations.map(
        (conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                title,
              }
            : conversation
      ),
    }));

  },

  deleteConversation: async (
    conversationId
  ) => {

    const error =
      await deleteConversationFromDB(
        conversationId
      );

    if (error) {
      console.error(error);
      return;
    }

    set((state) => ({

      conversations:
        state.conversations.filter(
          (conversation) =>
            conversation.id !== conversationId
        ),

      currentConversationId:
        state.currentConversationId ===
        conversationId
          ? null
          : state.currentConversationId,

    }));

  },

  clear: () =>
  set({
    conversations: [],
    currentConversationId: null,
    pendingPrompt: null,
    pendingAIAction: null,
    isTyping: false,
  }),

}));