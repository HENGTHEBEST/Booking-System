"use server";
import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { AuthActionState } from "@/components/auth/AuthForm";

export async function customerLogin(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const supabase = await createServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };
  redirect("/customer/marketplace");
}
