"use server";
import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function customerLogin(formData: FormData): Promise<void> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const supabase = await createServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  redirect("/customer/marketplace");
}
