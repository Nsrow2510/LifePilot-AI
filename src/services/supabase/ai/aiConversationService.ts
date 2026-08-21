import { supabase } from "@/lib/supabase";

export async function createConversation(
  userId: string,
  title = "New Chat"
) {
  const { data, error } = await supabase
    .from("ai_conversations")
    .insert({
      user_id: userId,
      title,
      last_message: null,
    })
    .select()
    .single();

  return { data, error };
}

export async function getConversations(
  userId: string
) {
  const { data, error } = await supabase
    .from("ai_conversations")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", {
      ascending: false,
    });

  return { data, error };
}

export async function getConversation(
  conversationId: string
) {
  const { data, error } = await supabase
    .from("ai_conversations")
    .select("*")
    .eq("id", conversationId)
    .single();

  return { data, error };
}

export async function renameConversation(
  conversationId: string,
  title: string
) {
  const { error } = await supabase
    .from("ai_conversations")
    .update({
      title,
      updated_at: new Date().toISOString(),
    })
    .eq("id", conversationId);

  return error;
}

export async function updateLastMessage(
  conversationId: string,
  message: string
) {
  const preview =
    message.length > 120
      ? `${message.slice(0, 120)}...`
      : message;

  const { error } = await supabase
    .from("ai_conversations")
    .update({
      last_message: preview,
      updated_at: new Date().toISOString(),
    })
    .eq("id", conversationId);

  return error;
}

export async function deleteConversation(
  conversationId: string
) {
  const { error } = await supabase
    .from("ai_conversations")
    .delete()
    .eq("id", conversationId);

  return error;
}