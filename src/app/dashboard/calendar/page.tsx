import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { CalendarView, type BookingAction } from "@/components/dashboard/CalendarView";
import { Card } from "@/components/ui/Card";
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
  const [{ data: bookings }, { data: services }, { data: customers }] = await Promise.all([
    supabase
      .from("bookings")
      .select("*")
      .eq("business_id", business!.id)
      .gte("start_at", new Date().toISOString())
      .neq("status", "cancelled")
      .order("start_at"),
    supabase.from("services").select("*").eq("business_id", business!.id),
    supabase.from("customers").select("*").eq("business_id", business!.id),
  ]);

  const serviceList = (services as Service[]) ?? [];
  const serviceById = new Map(serviceList.map((s) => [s.id, s]));
  const serviceNames = Object.fromEntries(serviceList.map((s) => [s.id, s.name]));
  const customerNames = Object.fromEntries(((customers as Customer[]) ?? []).map((c) => [c.id, c.name]));

  const allBookings = (bookings as Booking[]) ?? [];
  const todayStr = new Date().toISOString().slice(0, 10);
  const todaysBookings = allBookings.filter((b) => b.start_at.slice(0, 10) === todayStr);
  const pendingToday = todaysBookings.filter((b) => b.status === "pending").length;
  const projectedTodayCents = todaysBookings.reduce(
    (sum, b) => sum + (serviceById.get(b.service_id)?.price_cents ?? 0),
    0
  );

  async function updateBookingStatus(bookingId: string, action: BookingAction) {
    "use server";
    const supabase = await createServerClient();
    await supabase.from("bookings").update({ status: ACTION_TO_STATUS[action] }).eq("id", bookingId);
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">
          {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
        </h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">Scheduled today</div>
          <div className="font-display text-3xl font-semibold mt-1">{todaysBookings.length}</div>
        </Card>
        <Card>
          <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">Projected today</div>
          <div className="font-display text-3xl font-semibold mt-1">${(projectedTodayCents / 100).toFixed(2)}</div>
        </Card>
        <Card>
          <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">Pending confirmation</div>
          <div className="font-display text-3xl font-semibold mt-1">{pendingToday}</div>
        </Card>
      </div>

      <CalendarView
        bookings={allBookings}
        serviceNames={serviceNames}
        customerNames={customerNames}
        onAction={updateBookingStatus}
      />
    </div>
  );
}
