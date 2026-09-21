"use server";
import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { validateCustomerSignup } from "./validation";
import type { AuthActionState } from "@/components/auth/AuthForm";

export async function createCustomerAccount(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const input = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
  const validation = validateCustomerSignup(input);
  if (!validation.valid) return { error: validation.error };

  const supabase = await createServerClient();
  const { error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: { data: { name: input.name, phone: input.phone } },
  });
  if (error) return { error: error.message };

  redirect("/customer/marketplace");
}
