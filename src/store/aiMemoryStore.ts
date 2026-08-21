import { create } from "zustand";

import { AIMemory } from "@/types/aiMemory";

import {
  createMemory as createMemoryInDB,
  getMemories,
  updateMemory as updateMemoryInDB,
  deleteMemory as deleteMemoryFromDB,
} from "@/services/supabase/ai/aiMemoryService";

interface AIMemoryStore {
  memories: AIMemory[];

  loadMemories: (
    userId: string
  ) => Promise<void>;

  createMemory: (
    userId: string,
    category: string,
    key: string,
    value: string,
    summary: string,
    confidence?: number
  ) => Promise<void>;

  updateMemory: (
    id: string,
    category: string,
    key: string,
    value: string,
    summary: string,
    confidence?: number
  ) => Promise<void>;

  deleteMemory: (
    id: string
  ) => Promise<void>;

  clear: () => void;
}

export const useAIMemoryStore =
  create<AIMemoryStore>()((set) => ({

    memories: [],

    loadMemories: async (userId) => {

      const { data, error } =
        await getMemories(userId);

      if (error) {
        console.error(error);
        return;
      }

      set({
        memories: (data ?? []).map(
          (memory) => ({
            id: memory.id,
            category: memory.category,
            key: memory.key,
            value: memory.value,
            summary: memory.summary,
            confidence:
              memory.confidence,
            createdAt:
              memory.created_at,
            updatedAt:
              memory.updated_at,
          })
        ),
      });

    },

    createMemory: async (
      userId,
      category,
      key,
      value,
      summary,
      confidence = 100
    ) => {

      const { data, error } =
        await createMemoryInDB(
          userId,
          category,
          key,
          value,
          summary,
          confidence
        );

      if (error || !data) {
        console.error(error);
        return;
      }

      set((state) => ({

        memories: [
          ...state.memories,
          {
            id: data.id,
            category: data.category,
            key: data.key,
            value: data.value,
            summary: data.summary,
            confidence:
              data.confidence,
            createdAt:
              data.created_at,
            updatedAt:
              data.updated_at,
          },
        ],

      }));

    },

    updateMemory: async (
      id,
      category,
      key,
      value,
      summary,
      confidence = 100
    ) => {

      const error =
        await updateMemoryInDB(
          id,
          category,
          key,
          value,
          summary,
          confidence
        );

      if (error) {
        console.error(error);
        return;
      }

      set((state) => ({

        memories:
          state.memories.map(
            (memory) =>
              memory.id === id
                ? {
                    ...memory,
                    category,
                    key,
                    value,
                    summary,
                    confidence,
                    updatedAt:
                      new Date().toISOString(),
                  }
                : memory
          ),

      }));

    },

    deleteMemory: async (
      id
    ) => {

      const error =
        await deleteMemoryFromDB(id);

      if (error) {
        console.error(error);
        return;
      }

      set((state) => ({

        memories:
          state.memories.filter(
            (memory) =>
              memory.id !== id
          ),

      }));

    },

    clear: () =>
      set({
        memories: [],
      }),

  }));