import { supabase } from "@/lib/supabase";

export async function addMessage(
  conversationId: string,
  role: string,
  content: string
) {
  const { data, error } = await supabase
    .from("ai_messages")
    .insert({
      conversation_id: conversationId,
      role,
      content,
    })
    .select()
    .single();

  return {
    data,
    error,
  };
}

export async function getMessages(
  conversationId: string
) {
  const { data, error } = await supabase
    .from("ai_messages")
    .select("*")
    .eq("conversation_id", conversationId)
    .order("created_at", {
      ascending: true,
    });

  return {
    data,
    error,
  };
}

export async function deleteMessage(
  id: string
) {
  const { error } = await supabase
    .from("ai_messages")
    .delete()
    .eq("id", id);

  return error;
}

export async function deleteMessages(
  conversationId: string
) {
  const { error } = await supabase
    .from("ai_messages")
    .delete()
    .eq("conversation_id", conversationId);

  return error;
}