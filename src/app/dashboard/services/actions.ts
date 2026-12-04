"use server";
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { revalidatePath } from "next/cache";
import { validateServiceInput } from "./validation";

export async function createService(formData: FormData): Promise<void> {
  const business = await getCurrentBusiness();
  if (!business) throw new Error("Not authenticated");

  const input = {
    name: String(formData.get("name") ?? ""),
    duration_minutes: Number(formData.get("duration_minutes")),
    price_cents: Math.round(Number(formData.get("price")) * 100),
  };
  const validation = validateServiceInput(input);
  if (!validation.valid) throw new Error(validation.error);

  const description = String(formData.get("description") ?? "").trim();

  const supabase = await createServerClient();
  await supabase.from("services").insert({
    business_id: business.id,
    name: input.name,
    description: description || null,
    duration_minutes: input.duration_minutes,
    price_cents: input.price_cents,
    buffer_minutes: Number(formData.get("buffer_minutes") ?? 0),
    deposit_cents: Math.round(Number(formData.get("deposit") ?? 0) * 100),
  });
  revalidatePath("/dashboard/services");
}

export async function deleteService(serviceId: string): Promise<void> {
  const business = await getCurrentBusiness();
  if (!business) throw new Error("Not authenticated");
  const supabase = await createServerClient();
  await supabase.from("services").delete().eq("id", serviceId).eq("business_id", business.id);
  revalidatePath("/dashboard/services");
}
