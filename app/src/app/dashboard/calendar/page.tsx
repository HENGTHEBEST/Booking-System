import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { fetchTimeBlocks } from "@/lib/time-blocks";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { SectionBackground } from "@/components/ui/PageBackground";
import { CalendarWorkspace } from "@/components/dashboard/calendar/CalendarWorkspace";
import type {
  CalendarBlock,
  CalendarBooking,
  ServiceOption,
  StaffOption,
} from "@/components/dashboard/calendar/types";
import { eachDay, isISODate, isViewMode, rangeForView, todayISODate } from "@/lib/calendar";
import { durationMinutes } from "@/lib/calendar";
import type { Booking, Customer, Service, Staff } from "@/lib/types/database";

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; date?: string }>;
}) {
  const business = await getCurrentBusiness();
  if (!business) redirect("/login");

  const { view: viewParam, date: dateParam } = await searchParams;
  const view = isViewMode(viewParam) ? viewParam : "day";
  const date = isISODate(dateParam) ? dateParam : todayISODate();
  const { from, to } = rangeForView(view, date);
  const days = eachDay(from, to);

  const supabase = await createServerClient();
  const [{ data: bookings }, { data: services }, { data: customers }, { data: staff }, blocks] = await Promise.all([
    supabase
      .from("bookings")
      .select("*")
      .eq("business_id", business.id)
      .gte("start_at", `${from}T00:00:00Z`)
      .lte("start_at", `${to}T23:59:59Z`)
      .order("start_at"),
    supabase.from("services").select("*").eq("business_id", business.id).order("name"),
    supabase.from("customers").select("*").eq("business_id", business.id),
    supabase.from("staff").select("*").eq("business_id", business.id).order("name"),
    fetchTimeBlocks(supabase, business.id, `${from}T00:00:00Z`, `${to}T23:59:59Z`),
  ]);

  const serviceList = (services as Service[]) ?? [];
  const staffList = (staff as Staff[]) ?? [];
  const customerById = new Map(((customers as Customer[]) ?? []).map((c) => [c.id, c]));
  const serviceById = new Map(serviceList.map((s) => [s.id, s]));
  const staffById = new Map(staffList.map((s) => [s.id, s]));

  const calendarBookings: CalendarBooking[] = ((bookings as Booking[]) ?? []).map((b) => {
    const service = serviceById.get(b.service_id);
    const customer = customerById.get(b.customer_id);
    return {
      id: b.id,
      startAt: b.start_at,
      endAt: b.end_at,
      status: b.status,
      paymentStatus: b.payment_status,
      notes: b.notes,
      serviceId: b.service_id,
      serviceName: service?.name ?? "Service",
      durationMinutes: service?.duration_minutes ?? durationMinutes(b.start_at, b.end_at),
      priceCents: service?.price_cents ?? 0,
      depositCents: service?.deposit_cents ?? 0,
      staffId: b.staff_id,
      staffName: staffById.get(b.staff_id)?.name ?? "Unassigned",
      customerId: b.customer_id,
      customerName: customer?.name ?? "Customer",
      customerPhone: customer?.phone ?? null,
      customerEmail: customer?.email ?? null,
      customerNotes: customer?.notes ?? null,
    };
  });

  const calendarBlocks: CalendarBlock[] = blocks.map((t) => ({
    id: t.id,
    kind: t.kind,
    title: t.title,
    startAt: t.start_at,
    endAt: t.end_at,
    staffId: t.staff_id,
    staffName: t.staff_id ? (staffById.get(t.staff_id)?.name ?? null) : null,
  }));

  const staffOptions: StaffOption[] = staffList.map((s) => ({ id: s.id, name: s.name }));
  const serviceOptions: ServiceOption[] = serviceList.map((s) => ({
    id: s.id,
    name: s.name,
    durationMinutes: s.duration_minutes,
    priceCents: s.price_cents,
  }));

  return (
    <SectionBackground pattern={1} tint={false} opacity={0.12} className="-m-8 p-8">
      <div className="flex flex-col gap-8">
        <PageHeader
          eyebrow="Operations"
          tag={`${calendarBookings.length} in view`}
          title="Calendar"
          description="Navigate the day, week, or month, filter down to one practitioner, and action any booking without leaving the schedule."
        />

        <CalendarWorkspace
          view={view}
          date={date}
          days={days}
          bookings={calendarBookings}
          blocks={calendarBlocks}
          staff={staffOptions}
          services={serviceOptions}
          nowISO={new Date().toISOString()}
        />
      </div>
    </SectionBackground>
  );
}
