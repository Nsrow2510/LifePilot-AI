import {
  CalendarDays,
  Mail,
  Plane,
  Code2,
  BookOpen,
  Dumbbell,
  Briefcase,
  FileText,
  LucideIcon,
} from "lucide-react-native";

export interface QuickAction {
  id: string;
  title: string;
  icon: LucideIcon;
  prompt: string;
}

export const QUICK_ACTIONS: QuickAction[] = [
  {
    id: "plan-day",
    title: "Plan My Day",
    icon: CalendarDays,
    prompt:
      "Help me plan my day based on my tasks, meetings, priorities, and goals.",
  },
  {
    id: "draft-email",
    title: "Draft Email",
    icon: Mail,
    prompt:
      "Help me write a professional email. Ask me for the details if needed.",
  },
  {
    id: "plan-trip",
    title: "Plan Trip",
    icon: Plane,
    prompt:
      "Help me plan a trip including itinerary, budget, transportation, and accommodation.",
  },
  {
    id: "coding-help",
    title: "Coding Help",
    icon: Code2,
    prompt:
      "I'm working on a programming problem. Help me understand and solve it.",
  },
];

export const SUGGESTIONS: string[] = [
  "Summarize this document",
  "Explain binary search",
  "Create a workout plan",
  "Prepare me for an interview",
  "Plan my weekly goals",
  "Suggest healthy meals",
  "Review my resume",
  "Explain a system design concept",
  "Help me learn React Native",
  "Create a study schedule",
];