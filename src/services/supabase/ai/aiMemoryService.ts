import { supabase } from "@/lib/supabase";

export async function getMemoryByKey(
  userId: string,
  key: string
) {
  const { data, error } = await supabase
    .from("user_memories")
    .select("*")
    .eq("user_id", userId)
    .eq("key", key)
    .maybeSingle();

  return { data, error };
}

export async function createMemory(
  userId: string,
  category: string,
  key: string,
  value: string,
  summary: string,
  confidence = 100
) {
  const { data, error } = await supabase
    .from("user_memories")
    .insert({
      user_id: userId,
      category,
      key,
      value,
      summary,
      confidence,
    })
    .select()
    .single();

  return { data, error };
}

export async function getMemories(
  userId: string
) {
  const { data, error } = await supabase
    .from("user_memories")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", {
      ascending: true,
    });

  return { data, error };
}

export async function updateMemory(
  id: string,
  category: string,
  key: string,
  value: string,
  summary: string,
  confidence = 100
) {
  const { error } = await supabase
    .from("user_memories")
    .update({
      category,
      key,
      value,
      summary,
      confidence,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  return error;
}

export async function deleteMemory(
  id: string
) {
  const { error } = await supabase
    .from("user_memories")
    .delete()
    .eq("id", id);

  return error;
}