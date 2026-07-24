import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { initialMessages } from "@/constants/chat";
import { AIChatMessage } from "@/types/ai";

export interface AIConversation {
  id: string;
  title: string;
  messages: AIChatMessage[];
  createdAt: number;
  updatedAt: number;
}

interface AIStore {
  conversations: AIConversation[];
  currentConversationId: string | null;

  // NEW
  pendingPrompt: string | null;

  createConversation: (title?: string) => string;
  setCurrentConversation: (id: string) => void;
  clearCurrentConversation: () => void;

  // NEW
  setPendingPrompt: (prompt: string) => void;
  clearPendingPrompt: () => void;

  sendUserMessage: (
    conversationId: string,
    text: string
  ) => void;

  sendAssistantMessage: (
    conversationId: string,
    text: string
  ) => void;

  renameConversation: (
    id: string,
    title: string
  ) => void;

  deleteConversation: (id: string) => void;
}

export const useAIStore = create<AIStore>()(
  persist(
    (set) => ({
      conversations: [],

      currentConversationId: null,

      // NEW
      pendingPrompt: null,

      createConversation: (title = "New Chat") => {
        const id = Date.now().toString();

        set((state) => ({
          conversations: [
            {
              id,
              title,
              messages: [...initialMessages],
              createdAt: Date.now(),
              updatedAt: Date.now(),
            },
            ...state.conversations,
          ],
          currentConversationId: id,
        }));

        return id;
      },

      setCurrentConversation: (id) =>
        set({
          currentConversationId: id,
        }),

      clearCurrentConversation: () =>
        set({
          currentConversationId: null,
        }),

      // NEW
      setPendingPrompt: (prompt) =>
        set({
          pendingPrompt: prompt,
        }),

      clearPendingPrompt: () =>
        set({
          pendingPrompt: null,
        }),

      sendUserMessage: (conversationId, text) => {
        set((state) => ({
          conversations: state.conversations.map((conversation) =>
            conversation.id === conversationId
              ? {
                  ...conversation,
                  updatedAt: Date.now(),
                  messages: [
                    ...conversation.messages,
                    {
                      id: Date.now().toString(),
                      role: "user",
                      content: text,
                      timestamp: "Now",
                    },
                  ],
                }
              : conversation
          ),
        }));
      },

      sendAssistantMessage: (conversationId, text) => {
        set((state) => ({
          conversations: state.conversations.map((conversation) =>
            conversation.id === conversationId
              ? {
                  ...conversation,
                  updatedAt: Date.now(),
                  messages: [
                    ...conversation.messages,
                    {
                      id: (Date.now() + 1).toString(),
                      role: "assistant",
                      content: text,
                      timestamp: "Now",
                    },
                  ],
                }
              : conversation
          ),
        }));
      },

      renameConversation: (id, title) =>
        set((state) => ({
          conversations: state.conversations.map((conversation) =>
            conversation.id === id
              ? {
                  ...conversation,
                  title,
                }
              : conversation
          ),
        })),

      deleteConversation: (id) =>
        set((state) => ({
          conversations: state.conversations.filter(
            (conversation) => conversation.id !== id
          ),

          currentConversationId:
            state.currentConversationId === id
              ? null
              : state.currentConversationId,
        })),
    }),
    {
      name: "lifepilot-ai-store",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);