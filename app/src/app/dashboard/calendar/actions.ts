"use server";
import { revalidatePath } from "next/cache";
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import type { ActionResult, BookingAction } from "@/components/dashboard/calendar/types";
import type { BookingStatus, Service, TimeBlockKind } from "@/lib/types/database";

const ACTION_TO_STATUS: Record<BookingAction, BookingStatus> = {
  confirm: "confirmed",
  complete: "completed",
  no_show: "no_show",
  cancel: "cancelled",
};

const MISSING_TABLE_HINT =
  "Blocked time needs the time_blocks table — run supabase/migrations/0005_time_blocks.sql.";

async function requireBusiness() {
  const business = await getCurrentBusiness();
  if (!business) throw new Error("Not authenticated");
  return business;
}

function refresh() {
  revalidatePath("/dashboard/calendar");
}

export async function updateBookingStatus(bookingId: string, action: BookingAction): Promise<ActionResult> {
  const business = await requireBusiness();
  const supabase = await createServerClient();
  const { error } = await supabase
    .from("bookings")
    .update({ status: ACTION_TO_STATUS[action] })
    .eq("id", bookingId)
    .eq("business_id", business.id);
  if (error) return { ok: false, error: error.message };
  refresh();
  return { ok: true };
}

export async function rescheduleBooking(
  bookingId: string,
  date: string,
  time: string
): Promise<ActionResult> {
  const business = await requireBusiness();
  const supabase = await createServerClient();

  const { data: booking } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", bookingId)
    .eq("business_id", business.id)
    .maybeSingle();
  if (!booking) return { ok: false, error: "Booking not found" };

  // Keep the appointment's own length rather than the service's current default,
  // so rescheduling never silently resizes a booking.
  const lengthMs = new Date(booking.end_at).getTime() - new Date(booking.start_at).getTime();
  const startAt = `${date}T${time}:00Z`;
  const endAt = new Date(new Date(startAt).getTime() + lengthMs).toISOString();

  const { error } = await supabase
    .from("bookings")
    .update({ start_at: startAt, end_at: endAt })
    .eq("id", bookingId)
    .eq("business_id", business.id);
  if (error) {
    return {
      ok: false,
      error: error.code === "23505" ? "That practitioner already has a booking at this time." : error.message,
    };
  }
  refresh();
  return { ok: true };
}

export async function changeBookingStaff(bookingId: string, staffId: string): Promise<ActionResult> {
  const business = await requireBusiness();
  const supabase = await createServerClient();
  const { error } = await supabase
    .from("bookings")
    .update({ staff_id: staffId })
    .eq("id", bookingId)
    .eq("business_id", business.id);
  if (error) {
    return {
      ok: false,
      error: error.code === "23505" ? "That practitioner is already booked at this time." : error.message,
    };
  }
  refresh();
  return { ok: true };
}

export async function updateBookingNote(bookingId: string, note: string): Promise<ActionResult> {
  const business = await requireBusiness();
  const supabase = await createServerClient();
  const { error } = await supabase
    .from("bookings")
    .update({ notes: note.trim() || null })
    .eq("id", bookingId)
    .eq("business_id", business.id);
  if (error) return { ok: false, error: error.message };
  refresh();
  return { ok: true };
}

export async function createTimeBlock(input: {
  kind: TimeBlockKind;
  staffId: string | null;
  title: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  allDay: boolean;
}): Promise<ActionResult> {
  const business = await requireBusiness();
  const supabase = await createServerClient();

  const startAt = `${input.startDate}T${input.allDay ? "00:00" : input.startTime}:00Z`;
  const endAt = input.allDay
    ? `${input.endDate}T23:59:00Z`
    : `${input.endDate || input.startDate}T${input.endTime}:00Z`;

  if (new Date(endAt) <= new Date(startAt)) {
    return { ok: false, error: "The block has to end after it starts." };
  }

  const { error } = await supabase.from("time_blocks").insert({
    business_id: business.id,
    staff_id: input.staffId,
    kind: input.kind,
    title: input.title.trim() || null,
    start_at: startAt,
    end_at: endAt,
  });
  if (error) {
    return { ok: false, error: error.code === "42P01" ? MISSING_TABLE_HINT : error.message };
  }
  refresh();
  return { ok: true };
}

export async function deleteTimeBlock(blockId: string): Promise<ActionResult> {
  const business = await requireBusiness();
  const supabase = await createServerClient();
  const { error } = await supabase
    .from("time_blocks")
    .delete()
    .eq("id", blockId)
    .eq("business_id", business.id);
  if (error) return { ok: false, error: error.message };
  refresh();
  return { ok: true };
}

export async function createManualBooking(input: {
  serviceId: string;
  staffId: string;
  date: string;
  time: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes: string;
}): Promise<ActionResult> {
  const business = await requireBusiness();
  const supabase = await createServerClient();

  const { data: service } = await supabase
    .from("services")
    .select("*")
    .eq("id", input.serviceId)
    .eq("business_id", business.id)
    .maybeSingle();
  if (!service) return { ok: false, error: "Service not found" };
  const svc = service as Service;

  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .upsert(
      {
        business_id: business.id,
        name: input.customerName.trim(),
        email: input.customerEmail.trim().toLowerCase(),
        phone: input.customerPhone.trim() || null,
      },
      { onConflict: "business_id,email" }
    )
    .select()
    .single();
  if (customerError || !customer) {
    return { ok: false, error: customerError?.message ?? "Could not save the customer" };
  }

  const startAt = `${input.date}T${input.time}:00Z`;
  const endAt = new Date(new Date(startAt).getTime() + svc.duration_minutes * 60000).toISOString();

  const { error } = await supabase.from("bookings").insert({
    business_id: business.id,
    service_id: input.serviceId,
    staff_id: input.staffId,
    customer_id: customer.id,
    start_at: startAt,
    end_at: endAt,
    // Booked by the business itself, so it needs no customer-side confirmation.
    status: "confirmed",
    notes: input.notes.trim() || null,
  });
  if (error) {
    return {
      ok: false,
      error: error.code === "23505" ? "That practitioner already has a booking at this time." : error.message,
    };
  }
  refresh();
  return { ok: true };
}
