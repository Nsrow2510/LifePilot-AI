import { supabase } from "@/lib/supabase";
import { Task } from "@/types/task";

/**
 * Get all tasks for the currently logged-in user
 */
export async function getTasks(): Promise<Task[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    throw error;
  }

  return (data ?? []).map(mapTaskFromDB);
}

/**
 * Get tasks for AI
 */
export async function getTasksForAI() {
  const tasks = await getTasks();

  return tasks.map((task) => ({
    title: task.title,
    completed: task.completed,
    priority: task.priority,
    dueDate: task.dueDate,
    category: task.category,
  }));
}

/**
 * Add a new task
 */
export async function addTask(
  task: Omit<Task, "id" | "createdAt">
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error(
      "User not logged in"
    );
  }

  const { data, error } = await supabase
  .from("tasks")
  .insert({
    user_id: user.id,
    title: task.title,
    description: task.description ?? null,
    completed: task.completed,
    priority: task.priority,
    category: task.category ?? null,
    due_date: task.dueDate ?? null,
    reminder: task.reminder ?? 0,
  })
  .select()
  .single();

  if (error) {
    throw error;
  }

  return mapTaskFromDB(data);
}

/**
 * Toggle task completion
 */
export async function toggleTask(
  id: string,
  completed: boolean
) {
  const { error } =
    await supabase
      .from("tasks")
      .update({
        completed,

        updated_at:
          new Date().toISOString(),
      })
      .eq("id", id);

  if (error) {
    throw error;
  }
}

/**
 * Delete a task
 */
export async function deleteTask(
  id: string
) {
  const { error } =
    await supabase
      .from("tasks")
      .delete()
      .eq("id", id);

  if (error) {
    throw error;
  }
}

/**
 * Update a task
 */
export async function updateTask(
  id: string,
  updates: Partial<Task>
) {
  const { error } =
    await supabase
      .from("tasks")
      .update({
        ...(updates.title !== undefined && {
          title: updates.title,
        }),

        ...(updates.description !==
          undefined && {
          description:
            updates.description,
        }),

        ...(updates.priority !==
          undefined && {
          priority:
            updates.priority,
        }),

        ...(updates.category !==
          undefined && {
          category:
            updates.category,
        }),

        ...(updates.completed !==
          undefined && {
          completed:
            updates.completed,
        }),

        ...(updates.dueDate !==
          undefined && {
          due_date:
            updates.dueDate,
        }),

        ...(updates.reminder !==
          undefined && {
          reminder:
            updates.reminder,
        }),

        updated_at:
          new Date().toISOString(),
      })
      .eq("id", id);

  if (error) {
    throw error;
  }
}

/**
 * Save local notification ID
 */
export async function updateTaskNotificationId(
  id: string,
  notificationId: string | null
) {
  const { error } =
    await supabase
      .from("tasks")
      .update({
        notification_id:
          notificationId,

        updated_at:
          new Date().toISOString(),
      })
      .eq("id", id);

  if (error) {
    throw error;
  }
}

/**
 * Convert database row into app Task
 */
function mapTaskFromDB(
  task: any
): Task {
  return {
    id: task.id,

    title: task.title,

    description:
      task.description,

    completed:
      task.completed,

    priority:
      task.priority,

    category:
      task.category,

    dueDate:
      task.due_date,

    reminder:
      task.reminder,

    notificationId:
      task.notification_id,

    createdAt:
      task.created_at,
  };
}