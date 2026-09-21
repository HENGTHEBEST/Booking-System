"use server";
import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { AuthActionState } from "@/components/auth/AuthForm";

export async function login(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const supabase = await createServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };

  if (data.user?.user_metadata?.role === "customer") {
    redirect("/customer/marketplace");
  }
  redirect("/dashboard");
}
