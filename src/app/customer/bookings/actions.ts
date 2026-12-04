"use server";
import { createServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

export async function cancelMyBooking(bookingId: string): Promise<void> {
  const sessionClient = await createServerClient();
  const { data: userData } = await sessionClient.auth.getUser();
  if (!userData.user) throw new Error("Not authenticated");

  const admin = createAdminClient();
  const { data: booking } = await admin.from("bookings").select("*").eq("id", bookingId).maybeSingle();
  if (!booking) throw new Error("Booking not found");

  const { data: customer } = await admin
    .from("customers")
    .select("*")
    .eq("id", booking.customer_id)
    .maybeSingle();
  if (!customer || customer.user_id !== userData.user.id) {
    throw new Error("Not authorized to cancel this booking");
  }

  await admin.from("bookings").update({ status: "cancelled" }).eq("id", bookingId);
  revalidatePath("/customer/bookings");
}
