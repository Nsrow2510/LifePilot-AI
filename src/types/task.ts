export type TaskPriority =
  | "low"
  | "medium"
  | "high";

export type TaskCategory =
  | "Study"
  | "Work"
  | "Personal"
  | "Shopping"
  | "Health"
  | "Finance"
  | "Travel"
  | "Documents"
  | "Others";

export interface Task {
  id: string;

  title: string;

  description?: string;

  completed: boolean;

  priority: TaskPriority;

  category?: TaskCategory;

  dueDate?: string;

  reminder?: number;

  notificationId?: string | null;

  createdAt: string;
}