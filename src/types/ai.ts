export interface AIQuickAction {
  id: string;
  title: string;
  subtitle: string;
  prompt: string;
  icon: string;
  color: string;
}

export interface AISuggestion {
  id: string;
  title: string;
  description: string;
  prompt: string;
}

export interface AIRecentChat {
  id: string;
  title: string;
  timestamp: string;
}

export interface AIMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface AIChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}