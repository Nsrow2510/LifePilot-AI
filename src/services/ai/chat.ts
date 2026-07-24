import { supabase } from "@/lib/supabase";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function chatWithAI(messages: ChatMessage[]) {
  const { data, error } = await supabase.functions.invoke("chat", {
    body: { messages },
  });

  console.log("DATA:", data);
  console.log("ERROR:", error);

  if (error) {
    console.log("STATUS:", error);

    if (error.context) {
      const text = await error.context.text();
      console.log("EDGE FUNCTION RESPONSE:", text);
    }

    throw error;
  }

  return data.reply;
}