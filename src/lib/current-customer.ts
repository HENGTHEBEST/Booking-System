import { createServerClient } from "@/lib/supabase/server";
import type { Customer } from "@/lib/types/database";

export async function getCurrentCustomer(): Promise<Customer | null> {
  const supabase = await createServerClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return null;

  const { data } = await supabase
    .from("customers")
    .select("*")
    .eq("user_id", userData.user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (data as Customer) ?? null;
}
