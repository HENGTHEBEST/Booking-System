"use server";
import { createServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateCustomerAccount(formData: FormData): Promise<void> {
  const supabase = await createServerClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) throw new Error("Not authenticated");

  const name = String(formData.get("name") ?? "");
  const phone = String(formData.get("phone") ?? "");

  // Keep the canonical name/phone on the auth user itself, since a customer
  // may not have any per-business `customers` row yet (that's only created
  // at their first booking) — without this, Save would silently update zero
  // rows for a brand-new account.
  await supabase.auth.updateUser({ data: { name, phone } });
  await supabase.from("customers").update({ name, phone }).eq("user_id", userData.user.id);

  revalidatePath("/customer/account");
}
