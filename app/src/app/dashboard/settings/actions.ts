"use server";
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { revalidatePath } from "next/cache";

export type SettingsActionState = { error: string } | { success: true } | null;

export async function updateBusinessProfile(
  _prevState: SettingsActionState,
  formData: FormData
): Promise<SettingsActionState> {
  const business = await getCurrentBusiness();
  if (!business) return { error: "Not authenticated" };

  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Business name is required." };

  const coverImageUrl = String(formData.get("cover_image_url") ?? "").trim();
  const logoUrl = String(formData.get("logo_url") ?? "").trim();
  const cancellationPolicy = String(formData.get("cancellation_policy") ?? "").trim();
  const bookingPolicy = String(formData.get("booking_policy") ?? "").trim();

  const supabase = await createServerClient();
  const { error } = await supabase
    .from("businesses")
    .update({
      name,
      cover_image_url: coverImageUrl || null,
      logo_url: logoUrl || null,
      cancellation_policy: cancellationPolicy || null,
      booking_policy: bookingPolicy || null,
    })
    .eq("id", business.id);

  if (error) return { error: error.message };

  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard", "layout");
  revalidatePath(`/customer/shops/${business.slug}`);
  return { success: true };
}
