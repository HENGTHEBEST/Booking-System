import { createServerClient } from "@/lib/supabase/server";
import type { Business } from "@/lib/types/database";

export async function getCurrentBusiness(): Promise<Business | null> {
  const supabase = await createServerClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return null;

  const { data: ownedBusiness } = await supabase
    .from("businesses")
    .select("*")
    .eq("owner_user_id", userData.user.id)
    .maybeSingle();
  if (ownedBusiness) return ownedBusiness as Business;

  // Amendment (SDD ledger, Task 8): mirror is_business_member()'s owner-OR-staff
  // check, so staff logins resolve a business too, not just owners.
  const { data: staffRow } = await supabase
    .from("staff")
    .select("business_id")
    .eq("user_id", userData.user.id)
    .maybeSingle();
  if (!staffRow) return null;

  const { data: staffBusiness } = await supabase
    .from("businesses")
    .select("*")
    .eq("id", staffRow.business_id)
    .maybeSingle();

  return (staffBusiness as Business) ?? null;
}
