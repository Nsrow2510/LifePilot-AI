import AsyncStorage from "@react-native-async-storage/async-storage";
import { Task } from "@/types/task";

const TASKS_KEY = "lifepilot_tasks";

export async function saveTasks(tasks: Task[]) {
  await AsyncStorage.setItem(
    TASKS_KEY,
    JSON.stringify(tasks)
  );
}

export async function loadTasks(): Promise<Task[]> {
  const data = await AsyncStorage.getItem(TASKS_KEY);

  if (!data) return [];

  return JSON.parse(data);
}