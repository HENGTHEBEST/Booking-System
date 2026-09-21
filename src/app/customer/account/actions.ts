"use server";
import { createServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateCustomerAccount(formData: FormData): Promise<void> {
  const supabase = await createServerClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) throw new Error("Not authenticated");

  const name = String(formData.get("name") ?? "");
  const phone = String(formData.get("phone") ?? "");

  await supabase.from("customers").update({ name, phone }).eq("user_id", userData.user.id);
  revalidatePath("/customer/account");
}
