import { create } from "zustand";

import { Task } from "@/types/task";

import {
  getTasks,
  addTask as addTaskToDB,
  updateTask as updateTaskInDB,
  deleteTask as deleteTaskFromDB,
  toggleTask as toggleTaskInDB,
  updateTaskNotificationId,
} from "@/services/supabase/tasks";

import {

  scheduleTaskReminder,

  cancelTaskReminder,

} from "@/services/notifications/taskNotificationService";

interface TaskStore {
  tasks: Task[];
  isLoading: boolean;

  load: () => Promise<void>;

  addTask: (
    task: Omit<Task, "id" | "createdAt">
  ) => Promise<void>;

  toggleTask: (
    id: string
  ) => Promise<void>;

  deleteTask: (
    id: string
  ) => Promise<void>;

  updateTask: (
    id: string,
    updates: Partial<Task>
  ) => Promise<void>;

  clear: () => void;
}

export const useTaskStore =
  create<TaskStore>((set, get) => ({
    tasks: [],

    isLoading: true,

    /*
     * Load tasks
     */
    load: async () => {
      try {
        const tasks =
          await getTasks();

        set({
          tasks,
          isLoading: false,
        });
      } catch (error) {
        console.error(
          "Failed to load tasks:",
          error
        );

        set({
          tasks: [],
          isLoading: false,
        });
      }
    },

    /*
     * Add task
     */
    addTask: async (task) => {
  try {
    const createdTask =
      await addTaskToDB(task);

    // Schedule reminder
    if (
      createdTask.dueDate &&
      createdTask.reminder &&
      createdTask.reminder > 0
    ) {
      const notificationId =
        await scheduleTaskReminder(
          createdTask.id,
          createdTask.title,
          createdTask.dueDate,
          createdTask.reminder
        );

      // Save notification ID
      if (notificationId) {
        await updateTaskNotificationId(
          createdTask.id,
          notificationId
        );
      }
    }

    const tasks =
      await getTasks();

    set({ tasks });
  } catch (error) {
    console.error(
      "Failed to add task:",
      error
    );

    throw error;
  }
},

    /*
     * Toggle completion
     */
    toggleTask: async (id) => {
      try {
        const task =
          get().tasks.find(
            (t) => t.id === id
          );

        if (!task) return;

        /*
         * If completing the task,
         * cancel its reminder.
         */
        if (
          !task.completed &&
          task.notificationId
        ) {
          await cancelTaskReminder(
            task.notificationId
          );

          await updateTaskNotificationId(
            id,
            null
          );
        }

        /*
         * Update completion in DB
         */
        await toggleTaskInDB(
          id,
          !task.completed
        );

        /*
         * Update local state
         */
        set((state) => ({
          tasks: state.tasks.map(
            (item) =>
              item.id === id
                ? {
                    ...item,
                    completed:
                      !item.completed,
                    notificationId:
                      !item.completed
                        ? null
                        : item.notificationId,
                  }
                : item
          ),
        }));
      } catch (error) {
        console.error(
          "Failed to toggle task:",
          error
        );

        throw error;
      }
    },

    /*
     * Delete task
     */
    deleteTask: async (id) => {
      try {
        const task =
          get().tasks.find(
            (t) => t.id === id
          );

        /*
         * Cancel reminder first
         */
        if (task?.notificationId) {
          await cancelTaskReminder(
        task.notificationId
  );
}

        /*
         * Delete from Supabase
         */
        await deleteTaskFromDB(id);

        /*
         * Remove locally
         */
        set((state) => ({
          tasks:
            state.tasks.filter(
              (task) =>
                task.id !== id
            ),
        }));
      } catch (error) {
        console.error(
          "Failed to delete task:",
          error
        );

        throw error;
      }
    },

    /*
     * Update task
     */
    updateTask: async (
      id,
      updates
    ) => {
      try {
        const existingTask =
          get().tasks.find(
            (task) =>
              task.id === id
          );

        if (!existingTask) {
          return;
        }

        /*
         * Cancel old reminder
         * before changing the task.
         */
        if (
          existingTask.notificationId
        ) {
          await cancelTaskReminder(
            existingTask.notificationId
          );

          await updateTaskNotificationId(
            id,
            null
          );
        }

        /*
         * Update task
         */
        await updateTaskInDB(
          id,
          updates
        );

        /*
         * Build updated local task
         */
        const updatedTask: Task = {
          ...existingTask,
          ...updates,
        };

        /*
         * Schedule new reminder
         */
        if (
          updatedTask.dueDate &&
          updatedTask.reminder &&
          updatedTask.reminder > 0 &&
          !updatedTask.completed
        ) {
          const notificationId =
  await scheduleTaskReminder(
    updatedTask.id,
    updatedTask.title,
    updatedTask.dueDate,
    updatedTask.reminder
  );

          if (notificationId) {
            await updateTaskNotificationId(
              id,
              notificationId
            );

            updatedTask.notificationId =
              notificationId;
          }
        } else {
          updatedTask.notificationId =
            null;
        }

        /*
         * Update local state
         */
        set((state) => ({
          tasks: state.tasks.map(
            (task) =>
              task.id === id
                ? updatedTask
                : task
          ),
        }));
      } catch (error) {
        console.error(
          "Failed to update task:",
          error
        );

        throw error;
      }
    },

    /*
     * Clear tasks
     */
    clear: () =>
      set({
        tasks: [],
        isLoading: false,
      }),
  }));