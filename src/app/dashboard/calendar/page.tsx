import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { CalendarView, type BookingAction } from "@/components/dashboard/CalendarView";
import type { Booking, BookingStatus, Service, Customer } from "@/lib/types/database";

const ACTION_TO_STATUS: Record<BookingAction, BookingStatus> = {
  confirm: "confirmed",
  complete: "completed",
  no_show: "no_show",
  cancel: "cancelled",
};

export default async function CalendarPage() {
  const business = await getCurrentBusiness();
  const supabase = await createServerClient();
  const { data: bookings } = await supabase
    .from("bookings")
    .select("*")
    .eq("business_id", business!.id)
    .gte("start_at", new Date().toISOString())
    .neq("status", "cancelled")
    .order("start_at");

  const { data: services } = await supabase.from("services").select("*").eq("business_id", business!.id);
  const { data: customers } = await supabase.from("customers").select("*").eq("business_id", business!.id);

  const serviceNames = Object.fromEntries((services as Service[]).map((s) => [s.id, s.name]));
  const customerNames = Object.fromEntries((customers as Customer[]).map((c) => [c.id, c.name]));

  async function updateBookingStatus(bookingId: string, action: BookingAction) {
    "use server";
    const supabase = await createServerClient();
    await supabase.from("bookings").update({ status: ACTION_TO_STATUS[action] }).eq("id", bookingId);
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl">Calendar</h1>
      <CalendarView
        bookings={(bookings as Booking[]) ?? []}
        serviceNames={serviceNames}
        customerNames={customerNames}
        onAction={updateBookingStatus}
      />
    </div>
  );
}
