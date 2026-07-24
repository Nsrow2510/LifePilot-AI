import { supabase } from "@/lib/supabase";
import { Task } from "@/types/task";

/**
 * Get all tasks for the currently logged-in user
 */
export async function getTasks(): Promise<Task[]> {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []).map(mapTaskFromDB);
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
    throw new Error("User not logged in");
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
  })
  .select()
  .single();

if (error) throw error;

return mapTaskFromDB(data);
}

/**
 * Toggle task completion
 */
export async function toggleTask(
  id: string,
  completed: boolean
) {
  const { error } = await supabase
    .from("tasks")
    .update({
      completed,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) throw error;
}

/**
 * Delete a task
 */
export async function deleteTask(id: string) {
  const { error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", id);

  if (error) throw error;
}

/**
 * Update a task
 */
export async function updateTask(
  id: string,
  updates: Partial<Task>
) {
  const { error } = await supabase
    .from("tasks")
    .update({
      title: updates.title,
      description: updates.description,
      priority: updates.priority,
      category: updates.category,
      completed: updates.completed,
      due_date: updates.dueDate,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) throw error;
}

/**
 * Convert database row into app Task
 */
function mapTaskFromDB(task: any): Task {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    completed: task.completed,
    priority: task.priority,
    category: task.category,
    dueDate: task.due_date,
    createdAt: task.created_at,
  };
}