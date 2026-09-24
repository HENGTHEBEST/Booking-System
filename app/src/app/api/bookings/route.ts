import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAvailableSlots } from "@/lib/availability";
import { fetchTimeBlocksForDay } from "@/lib/time-blocks";
import { sendBookingConfirmationEmail } from "@/lib/notifications/email";
import { sendTelegramMessage } from "@/lib/notifications/telegram";
import type { Staff, Booking, Service, Business, Customer } from "@/lib/types/database";

export async function POST(req: NextRequest) {
  const sessionClient = await createServerClient();
  const { data: userData } = await sessionClient.auth.getUser();
  if (!userData.user) {
    return NextResponse.json({ error: "You must be logged in to book" }, { status: 401 });
  }

  const body = await req.json();
  const { businessSlug, serviceId, staffId, date, time, name, email, phone } = body;
  if (!staffId) {
    return NextResponse.json({ error: "A staff member must be selected" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data: business } = await supabase.from("businesses").select("*").eq("slug", businessSlug).single();
  if (!business) return NextResponse.json({ error: "Business not found" }, { status: 404 });
  const { data: service } = await supabase.from("services").select("*").eq("id", serviceId).single();
  if (!service) return NextResponse.json({ error: "Service not found" }, { status: 404 });
  const svc = service as Service;

  const { data: staffRow } = await supabase.from("staff").select("*").eq("id", staffId).single();
  if (!staffRow) return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
  const chosenStaff = staffRow as Staff;

  const { data: bookings } = await supabase
    .from("bookings")
    .select("*")
    .eq("staff_id", staffId)
    .gte("start_at", `${date}T00:00:00Z`)
    .lt("start_at", `${date}T23:59:59Z`)
    .neq("status", "cancelled");

  const timeBlocks = await fetchTimeBlocksForDay(supabase, business.id, date);

  const slots = getAvailableSlots({
    date,
    durationMinutes: svc.duration_minutes,
    bufferMinutes: svc.buffer_minutes,
    staff: [chosenStaff],
    bookings: (bookings as Booking[]) ?? [],
    timeBlocks,
    timezone: "UTC",
    now: new Date(),
  });

  const chosenSlot = slots.find((s) => s.time === time);
  if (!chosenSlot) {
    return NextResponse.json({ error: "This time is no longer available" }, { status: 409 });
  }

  const { data: customer } = await supabase
    .from("customers")
    .upsert(
      { business_id: business.id, name, email, phone, user_id: userData.user.id },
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
      staff_id: staffId,
      customer_id: customer.id,
      start_at: startAt,
      end_at: endAt,
      status: svc.deposit_cents > 0 ? "pending" : "confirmed",
    })
    .select()
    .single();

  if (error) {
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

  if (chosenStaff.telegram_chat_id) {
    await sendTelegramMessage(
      chosenStaff.telegram_chat_id,
      `New booking: ${svc.name} with ${name} on ${date} at ${time}`
    );
  }

  return NextResponse.json({ bookingId: booking.id }, { status: 201 });
}
