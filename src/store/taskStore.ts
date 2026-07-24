import { create } from "zustand";
import { Task } from "@/types/task";

import {
  getTasks,
  addTask as addTaskToDB,
  updateTask as updateTaskInDB,
  deleteTask as deleteTaskFromDB,
  toggleTask as toggleTaskInDB,
} from "@/services/supabase/tasks";

interface TaskStore {
  tasks: Task[];
  isLoading: boolean;

  load: () => Promise<void>;

  addTask: (
    task: Omit<Task, "id" | "createdAt">
  ) => Promise<void>;

  toggleTask: (id: string) => Promise<void>;

  deleteTask: (id: string) => Promise<void>;

  updateTask: (
    id: string,
    updates: Partial<Task>
  ) => Promise<void>;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  isLoading: true,

  load: async () => {
    try {
      const tasks = await getTasks();

      set({
        tasks,
        isLoading: false,
      });
    } catch (error) {
      console.error("Failed to load tasks:", error);

      set({
        tasks: [],
        isLoading: false,
      });
    }
  },

  addTask: async (task) => {
    try {
      await addTaskToDB(task);

      const tasks = await getTasks();

      set({ tasks });
    } catch (error) {
      console.error("Failed to add task:", error);
    }
  },

  toggleTask: async (id) => {
    try {
      const task = get().tasks.find((t) => t.id === id);

      if (!task) return;

      await toggleTaskInDB(id, !task.completed);

      const tasks = await getTasks();

      set({ tasks });
    } catch (error) {
      console.error("Failed to toggle task:", error);
    }
  },

  deleteTask: async (id) => {
    try {
      await deleteTaskFromDB(id);

      const tasks = await getTasks();

      set({ tasks });
    } catch (error) {
      console.error("Failed to delete task:", error);
    }
  },

  updateTask: async (id, updates) => {
    try {
      await updateTaskInDB(id, updates);

      const tasks = await getTasks();

      set({ tasks });
    } catch (error) {
      console.error("Failed to update task:", error);
    }
  },
}));