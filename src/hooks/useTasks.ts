import { useTaskStore } from "@/store/taskStore";

export function useTasks() {
  const tasks = useTaskStore((state) => state.tasks);
  const isLoading = useTaskStore((state) => state.isLoading);

  const load = useTaskStore((state) => state.load);
  const addTask = useTaskStore((state) => state.addTask);
  const toggleTask = useTaskStore((state) => state.toggleTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const updateTask = useTaskStore((state) => state.updateTask);
  const clear = useTaskStore((state) => state.clear);

  return {
    tasks,
    isLoading,
    load,
    addTask,
    toggleTask,
    deleteTask,
    updateTask,
    clear,
  };
}