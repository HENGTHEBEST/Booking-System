"use server";
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { revalidatePath } from "next/cache";
import { buildWorkingHoursPatch } from "./validation";
import type { Staff } from "@/lib/types/database";

export async function updateStaffProfile(staffId: string, formData: FormData): Promise<void> {
  const business = await getCurrentBusiness();
  if (!business) throw new Error("Not authenticated");

  const supabase = await createServerClient();
  await supabase
    .from("staff")
    .update({
      name: String(formData.get("name") ?? ""),
      role: String(formData.get("role") ?? ""),
      bio: String(formData.get("bio") ?? ""),
      photo_url: String(formData.get("photo_url") ?? "").trim() || null,
    })
    .eq("id", staffId)
    .eq("business_id", business.id);
  revalidatePath(`/dashboard/staff/${staffId}`);
}

export async function updateStaffDay(
  staffId: string,
  day: string,
  enabled: boolean,
  start: string,
  end: string
): Promise<void> {
  const business = await getCurrentBusiness();
  if (!business) throw new Error("Not authenticated");

  const supabase = await createServerClient();
  const { data: staffRow } = await supabase.from("staff").select("*").eq("id", staffId).single();
  const current = (staffRow as Staff).working_hours;
  const updated = buildWorkingHoursPatch(current, day, enabled, start, end);

  await supabase.from("staff").update({ working_hours: updated }).eq("id", staffId).eq("business_id", business.id);
  revalidatePath(`/dashboard/staff/${staffId}`);
}

export async function addBlockedDate(staffId: string, formData: FormData): Promise<void> {
  const business = await getCurrentBusiness();
  if (!business) throw new Error("Not authenticated");

  const date = String(formData.get("date") ?? "");
  const supabase = await createServerClient();
  const { data: staffRow } = await supabase.from("staff").select("*").eq("id", staffId).single();
  const daysOff = [...(staffRow as Staff).days_off, date];

  await supabase.from("staff").update({ days_off: daysOff }).eq("id", staffId).eq("business_id", business.id);
  revalidatePath(`/dashboard/staff/${staffId}`);
}
