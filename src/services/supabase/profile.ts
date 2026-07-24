import { supabase } from "@/lib/supabase";

export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) throw error;

  return data;
}

export async function saveProfile(
  userId: string,
  full_name: string
) {
  const { error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: userId,
        full_name,
      },
      {
        onConflict: "id",
      }
    );

  if (error) throw error;
}