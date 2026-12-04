"use server";
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { revalidatePath } from "next/cache";

export async function createStaff(formData: FormData): Promise<void> {
  const business = await getCurrentBusiness();
  if (!business) throw new Error("Not authenticated");

  const photoUrl = String(formData.get("photo_url") ?? "").trim();

  const supabase = await createServerClient();
  await supabase.from("staff").insert({
    business_id: business.id,
    name: String(formData.get("name") ?? ""),
    role: String(formData.get("role") ?? ""),
    photo_url: photoUrl || null,
    working_hours: {
      monday: { start: "09:00", end: "17:00" },
      tuesday: { start: "09:00", end: "17:00" },
      wednesday: { start: "09:00", end: "17:00" },
      thursday: { start: "09:00", end: "17:00" },
      friday: { start: "09:00", end: "17:00" },
    },
  });
  revalidatePath("/dashboard/staff");
}
