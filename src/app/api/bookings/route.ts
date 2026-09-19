import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAvailableSlots } from "@/lib/availability";
import { sendBookingConfirmationEmail } from "@/lib/notifications/email";
import { sendTelegramMessage } from "@/lib/notifications/telegram";
import type { Staff, Booking, Service, Business, Customer } from "@/lib/types/database";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { businessSlug, serviceId, date, time, name, email, phone } = body;

  const supabase = createAdminClient();
  const { data: business } = await supabase.from("businesses").select("*").eq("slug", businessSlug).single();
  if (!business) return NextResponse.json({ error: "Business not found" }, { status: 404 });
  const { data: service } = await supabase.from("services").select("*").eq("id", serviceId).single();
  if (!service) return NextResponse.json({ error: "Service not found" }, { status: 404 });
  const svc = service as Service;

  const { data: staff } = await supabase
    .from("staff")
    .select("*, service_staff!inner(service_id)")
    .eq("business_id", business.id)
    .eq("service_staff.service_id", serviceId);

  const staffIds = (staff as Staff[]).map((s) => s.id);
  const { data: bookings } = await supabase
    .from("bookings")
    .select("*")
    .in("staff_id", staffIds)
    .gte("start_at", `${date}T00:00:00Z`)
    .lt("start_at", `${date}T23:59:59Z`)
    .neq("status", "cancelled");

  const slots = getAvailableSlots({
    date,
    durationMinutes: svc.duration_minutes,
    bufferMinutes: svc.buffer_minutes,
    staff: staff as Staff[],
    bookings: (bookings as Booking[]) ?? [],
    timezone: "UTC",
    now: new Date(),
  });

  const chosenSlot = slots.find((s) => s.time === time);
  if (!chosenSlot) {
    return NextResponse.json({ error: "This time is no longer available" }, { status: 409 });
  }
  const assignedStaffId = chosenSlot.availableStaffIds[0];

  const { data: customer } = await supabase
    .from("customers")
    .upsert(
      { business_id: business.id, name, email, phone },
      { onConflict: "business_id,email" }
    )
    .select()
    .single();
  if (!customer) return NextResponse.json({ error: "Could not save customer" }, { status: 500 });

  const startAt = `${date}T${time}:00Z`;
  const endAt = new Date(new Date(startAt).getTime() + svc.duration_minutes * 60000).toISOString();

  const { data: booking, error } = await supabase
    .from("bookings")
    .insert({
      business_id: business.id,
      service_id: serviceId,
      staff_id: assignedStaffId,
      customer_id: customer.id,
      start_at: startAt,
      end_at: endAt,
      status: svc.deposit_cents > 0 ? "pending" : "confirmed",
    })
    .select()
    .single();

  if (error) {
    // unique(staff_id, start_at) violation = race lost
    if (error.code === "23505") {
      return NextResponse.json({ error: "This time was just booked" }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await sendBookingConfirmationEmail(
    booking as Booking,
    business as Business,
    svc,
    customer as Customer
  );

  const assignedStaff = (staff as Staff[]).find((s) => s.id === assignedStaffId);
  if (assignedStaff?.telegram_chat_id) {
    await sendTelegramMessage(
      assignedStaff.telegram_chat_id,
      `New booking: ${svc.name} with ${name} on ${date} at ${time}`
    );
  }

  return NextResponse.json({ bookingId: booking.id }, { status: 201 });
}
