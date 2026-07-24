import { supabase } from "@/lib/supabase";

export async function signIn(
  email: string,
  password: string
) {
  return await supabase.auth.signInWithPassword({
    email,
    password,
  });
}

export async function signUp(
  email: string,
  password: string
) {
  return await supabase.auth.signUp({
    email,
    password,
  });
}

export async function resetPassword(email: string) {
  return await supabase.auth.resetPasswordForEmail(email);
}

export async function logout() {
  return await supabase.auth.signOut();
}