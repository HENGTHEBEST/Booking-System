"use server";
import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { validateCustomerSignup } from "./validation";

export async function createCustomerAccount(formData: FormData): Promise<void> {
  const input = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
  const validation = validateCustomerSignup(input);
  if (!validation.valid) throw new Error(validation.error);

  const supabase = await createServerClient();
  const { error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: { data: { name: input.name, phone: input.phone } },
  });
  if (error) throw new Error(error.message);

  redirect("/customer/marketplace");
}
