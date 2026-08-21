import { useTaskStore } from "@/store/taskStore";
import { useAIMemoryStore } from "@/store/aiMemoryStore";

export function buildAIContext(): string {
  const tasks = useTaskStore.getState().tasks;

  const memories =
    useAIMemoryStore.getState().memories;

  const pending = tasks.filter(
    (t) => !t.completed
  );

  const completed = tasks.filter(
    (t) => t.completed
  );

  const memoryContext =
    memories.length > 0
      ? memories
          .map(
            (memory) =>
              `• ${memory.category}: ${memory.memory}`
          )
          .join("\n")
      : "None";

  let context = `
========================
USER TASK SUMMARY
========================

Total Tasks: ${tasks.length}

Pending Tasks: ${pending.length}

Completed Tasks: ${completed.length}

Pending Tasks:
`;

  if (pending.length === 0) {
    context += "\nNone\n";
  } else {
    pending.forEach((task) => {
      context += `
• ${task.title}
Priority: ${task.priority}
Category: ${task.category ?? "None"}
Due: ${task.dueDate ?? "No due date"}
`;
    });
  }

  context += `

Completed Tasks:
`;

  if (completed.length === 0) {
    context += "\nNone\n";
  } else {
    completed.forEach((task) => {
      context += `
• ${task.title}
`;
    });
  }

  context += `

========================
USER MEMORIES
========================

${memoryContext}
`;

  return context;
}