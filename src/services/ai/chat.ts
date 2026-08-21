import { supabase } from "@/lib/supabase";
import { buildAIContext } from "./contextBuilder";
import { getMemories } from "@/services/supabase/ai/aiMemoryService";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AIMemoryResult {
  save: boolean;

  category?: string | null;

  key?: string | null;

  value?: string | null;

  summary?: string | null;

  confidence?: number | null;
}

export interface AIActionResult {
  action:
    | "reply"
    | "create_task"
    | "update_task"
    | "complete_task"
    | "delete_task"
    | "clarify_create_task";

  reply: string;

  title?: string;

  description?: string;

  task?: string;

  priority?: "low" | "medium" | "high";

  category?: string;

  dueDate?: string | null;

  missing?: string[];

  memory: AIMemoryResult;
}

export async function chatWithAI(
  messages: ChatMessage[]
): Promise<AIActionResult> {
  try {
    const context = buildAIContext();

    const now = new Date();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Load long-term memories
    let memories: any[] = [];

    if (user) {
      const { data } = await getMemories(user.id);
      memories = data ?? [];
    }

    console.log("Loaded memories:", memories);

    const { data, error } =
      await supabase.functions.invoke("chat", {
        body: {
          messages,
          context,
          memories,

          currentDate: now.toISOString().split("T")[0],

          currentTime: now.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          }),

          weekday: now.toLocaleDateString("en-US", {
            weekday: "long",
          }),

          timezone:
            Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
      });

    if (error) {
      console.warn(error);

      return {
        action: "reply",
        reply:
          "Sorry, the AI service is temporarily unavailable.",
        memory: {
          save: false,
        },
      };
    }

    console.log("AI Response:", data);

    return (data.result ?? data) as AIActionResult;
  } catch (err) {
    console.warn(err);

    return {
      action: "reply",
      reply:
        "Sorry, I couldn't reach the AI service.",
      memory: {
        save: false,
      },
    };
  }
}

/*
 * ====================================================
 * EMAIL AI
 * ====================================================
 */

export interface EmailAIResult {
  summary: string;

  priority:
    | "low"
    | "medium"
    | "high"
    | "urgent";

  category:
    | "work"
    | "personal"
    | "finance"
    | "shopping"
    | "travel"
    | "social"
    | "newsletter"
    | "other";

  requiresReply: boolean;

  actionItems: string[];

  suggestedReply?: string | null;
}

/*
 * ====================================================
 * ANALYZE EMAIL WITH AI
 * ====================================================
 */

export async function analyzeEmailWithAI(
  email: {
    senderName?: string | null;
    senderEmail?: string | null;
    subject?: string | null;
    body?: string | null;
  }
): Promise<EmailAIResult> {
  try {
    const {
      data,
      error,
    } = await supabase.functions.invoke(
      "chat",
      {
        body: {
          /*
           * Tell the existing chat Edge Function
           * that this request is email analysis.
           */
          mode: "email_analysis",

          email: {
            senderName:
              email.senderName ?? "",

            senderEmail:
              email.senderEmail ?? "",

            subject:
              email.subject ?? "",

            body:
              email.body ?? "",
          },
        },
      }
    );

    if (error) {
      console.error(
        "Email AI function error:",
        error
      );

      /*
       * Try to read the actual Edge Function
       * response for easier debugging.
       */
      try {
        if (
          "context" in error &&
          error.context
        ) {
          const errorBody =
            await error.context.json();

          console.error(
            "Email AI server response:",
            errorBody
          );
        }
      } catch (parseError) {
        console.error(
          "Could not read Edge Function error:",
          parseError
        );
      }

      throw error;
    }

    console.log(
      "Email AI response:",
      data
    );

    if (!data?.result) {
      throw new Error(
        "Email AI returned an invalid response."
      );
    }

    return data.result as EmailAIResult;
  } catch (error) {
    console.error(
      "Failed to analyze email:",
      error
    );

    /*
     * Safe fallback.
     */
    return {
      summary:
        "AI summary is currently unavailable.",

      priority: "low",

      category: "other",

      requiresReply: false,

      actionItems: [],

      suggestedReply: null,
    };
  }
}