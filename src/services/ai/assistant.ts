import {
  chatWithAI,
  ChatMessage,
  AIActionResult,
} from "./chat";

export async function sendAIMessage(
  messages: ChatMessage[]
): Promise<AIActionResult> {
  return await chatWithAI(messages);
}