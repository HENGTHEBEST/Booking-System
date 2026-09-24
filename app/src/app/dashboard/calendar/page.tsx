import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { CalendarView, type BookingAction } from "@/components/dashboard/CalendarView";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Card } from "@/components/ui/Card";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";
import type { Booking, BookingStatus, Service, Customer, Staff } from "@/lib/types/database";
import { SectionBackground } from "@/components/ui/PageBackground";

const ACTION_TO_STATUS: Record<BookingAction, BookingStatus> = {
  confirm: "confirmed",
  complete: "completed",
  no_show: "no_show",
  cancel: "cancelled",
};

export default async function CalendarPage() {
  const business = await getCurrentBusiness();
  if (!business) redirect("/login");
  const supabase = await createServerClient();
  const [{ data: bookings }, { data: services }, { data: customers }, { data: staff }] = await Promise.all([
    supabase
      .from("bookings")
      .select("*")
      .eq("business_id", business.id)
      .gte("start_at", new Date().toISOString())
      .neq("status", "cancelled")
      .order("start_at"),
    supabase.from("services").select("*").eq("business_id", business.id),
    supabase.from("customers").select("*").eq("business_id", business.id),
    supabase.from("staff").select("*").eq("business_id", business.id),
  ]);

  const serviceList = (services as Service[]) ?? [];
  const serviceById = new Map(serviceList.map((s) => [s.id, s]));
  const serviceNames = Object.fromEntries(serviceList.map((s) => [s.id, s.name]));
  const customerList = (customers as Customer[]) ?? [];
  const customerNames = Object.fromEntries(customerList.map((c) => [c.id, c.name]));
  const customerContacts = Object.fromEntries(customerList.map((c) => [c.id, c.phone ?? c.email ?? ""]));
  const staffNames = Object.fromEntries(((staff as Staff[]) ?? []).map((s) => [s.id, s.name]));
  const serviceDurations = Object.fromEntries(serviceList.map((s) => [s.id, s.duration_minutes]));

  const allBookings = (bookings as Booking[]) ?? [];
  const todayStr = new Date().toISOString().slice(0, 10);
  const todaysBookings = allBookings.filter((b) => b.start_at.slice(0, 10) === todayStr);
  const pendingToday = todaysBookings.filter((b) => b.status === "pending").length;
  const projectedTodayCents = todaysBookings.reduce(
    (sum, b) => sum + (serviceById.get(b.service_id)?.price_cents ?? 0),
    0
  );
  const depositedTodayCents = todaysBookings
    .filter((b) => b.payment_status !== "unpaid")
    .reduce((sum, b) => sum + (serviceById.get(b.service_id)?.deposit_cents ?? 0), 0);
  const staffCount = ((staff as Staff[]) ?? []).length || 1;
  const dailyCapacity = staffCount * 8;
  const capacityPct = Math.min(100, Math.round((todaysBookings.length / dailyCapacity) * 100));

  const hourBuckets = Array.from({ length: 5 }, (_, i) => 9 + i * 2);
  const rhythm = hourBuckets.map((h) => ({
    hour: h,
    count: todaysBookings.filter(
      (b) => new Date(b.start_at).getHours() >= h && new Date(b.start_at).getHours() < h + 2
    ).length,
  }));
  const peakHour = rhythm.reduce((max, r) => (r.count > max.count ? r : max), rhythm[0]);
  const maxRhythm = Math.max(1, ...rhythm.map((r) => r.count));

  const now = new Date();

  async function updateBookingStatus(bookingId: string, action: BookingAction) {
    "use server";
    const supabase = await createServerClient();
    await supabase.from("bookings").update({ status: ACTION_TO_STATUS[action] }).eq("id", bookingId);
  }

  return (
    <SectionBackground pattern={1} tint={false} opacity={0.12} className="-m-8 p-8">
      <div className="flex flex-col gap-8">
        <PageHeader
          eyebrow="Schedule ledger"
          tag={`${allBookings.length} upcoming`}
          title={
            <span className="flex items-baseline gap-3 flex-wrap">
              {now.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}
              <span className="text-2xl font-normal text-border-strong">{now.getFullYear()}</span>
            </span>
          }
          description="Every confirmed, pending, and at-risk session on the books — reviewed and actioned from one ledger."
        />

        <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StaggerItem>
            <Card className="h-full">
              <div className="flex items-center justify-between">
                <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">Scheduled sessions</div>
                <span className="material-symbols-outlined text-[18px] text-muted">event_available</span>
              </div>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="font-display text-3xl font-semibold text-ink">{todaysBookings.length}</span>
                <span className="text-sm text-muted">/ {dailyCapacity} capacity</span>
              </div>
              <div className="mt-3 h-1.5 rounded-full bg-surface2 overflow-hidden">
                <div className="h-full bg-ink rounded-full transition-all" style={{ width: `${capacityPct}%` }} />
              </div>
              <div className="text-[11px] text-muted mt-1.5">{capacityPct}% of capacity</div>
            </Card>
          </StaggerItem>
          <StaggerItem>
            <Card className="h-full">
              <div className="flex items-center justify-between">
                <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">Projected volume</div>
                <span className="material-symbols-outlined text-[18px] text-muted">payments</span>
              </div>
              <div className="font-display text-3xl font-semibold mt-1 text-ink">
                ${(projectedTodayCents / 100).toFixed(2)}
              </div>
              <div className="text-[11px] text-muted mt-1.5">
                ${(depositedTodayCents / 100).toFixed(2)} secured deposits
              </div>
            </Card>
          </StaggerItem>
          <StaggerItem>
            <Card className="h-full">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">Action queue</div>
                {pendingToday > 0 && (
                  <span className="text-[10px] uppercase tracking-wider font-semibold bg-surface2 text-ink px-2 py-0.5 rounded">
                    Requires review
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="font-display text-3xl font-semibold text-ink">{pendingToday}</span>
                <span className="text-sm text-muted">pending validation</span>
              </div>
              <div className="text-[11px] mt-1.5">
                {pendingToday > 0 ? (
                  <span className="flex items-center gap-1 text-danger font-medium">
                    <span className="material-symbols-outlined text-[14px]">schedule</span>
                    Awaiting confirmation
                  </span>
                ) : (
                  <span className="text-muted">All caught up</span>
                )}
              </div>
            </Card>
          </StaggerItem>
          <StaggerItem>
            <Card className="h-full">
              <div className="flex items-center justify-between">
                <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">Studio rhythm</div>
                <span className="text-[11px] text-muted">
                  Peak {peakHour.count > 0 ? `${peakHour.hour}:00` : "—"}
                </span>
              </div>
              <div className="flex items-end gap-1.5 h-10 mt-3">
                {rhythm.map((r) => (
                  <div key={r.hour} className="flex-1 bg-surface2 rounded-sm overflow-hidden flex items-end h-full">
                    <div
                      className="w-full bg-ink rounded-sm transition-all"
                      style={{ height: `${(r.count / maxRhythm) * 100}%`, minHeight: r.count > 0 ? "4px" : 0 }}
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-[10px] text-muted mt-1.5">
                <span>{hourBuckets[0]}:00</span>
                <span>{hourBuckets[hourBuckets.length - 1]}:00</span>
              </div>
            </Card>
          </StaggerItem>
        </StaggerGroup>

        <CalendarView
          bookings={allBookings}
          serviceNames={serviceNames}
          serviceDurations={serviceDurations}
          customerNames={customerNames}
          customerContacts={customerContacts}
          staffNames={staffNames}
          onAction={updateBookingStatus}
        />
      </div>
    </SectionBackground>
  );
}
