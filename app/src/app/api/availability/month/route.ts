import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAvailableSlots } from "@/lib/availability";
import { fetchBookableStaff } from "@/lib/bookable-staff";
import { fetchTimeBlocks } from "@/lib/time-blocks";
import type { Booking, Service } from "@/lib/types/database";

/** "YYYY-MM" -> every "YYYY-MM-DD" in that month, from today onward if it's the current month. */
function datesInMonth(month: string, now: Date): string[] {
  const [year, mon] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(year, mon, 0)).getUTCDate();
  const todayStr = now.toISOString().slice(0, 10);
  const dates: string[] = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const d = `${year}-${String(mon).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    if (d >= todayStr) dates.push(d);
  }
  return dates;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const businessSlug = searchParams.get("businessSlug");
  const serviceId = searchParams.get("serviceId");
  const staffId = searchParams.get("staffId");
  const month = searchParams.get("month"); // "YYYY-MM"

  if (!businessSlug || !serviceId || !month) {
    return NextResponse.json({ error: "Missing required query params" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("slug", businessSlug)
    .maybeSingle();
  if (!business) return NextResponse.json({ error: "Business not found" }, { status: 404 });

  const { data: service } = await supabase
    .from("services")
    .select("*")
    .eq("id", serviceId)
    .eq("business_id", business.id)
    .maybeSingle();
  if (!service) return NextResponse.json({ error: "Service not found" }, { status: 404 });
  const svc = service as Service;

  const staffList = await fetchBookableStaff(supabase, business.id, serviceId, staffId);
  const staffIds = staffList.map((s) => s.id);

  const now = new Date();
  const dates = datesInMonth(month, now);
  if (dates.length === 0 || staffIds.length === 0) {
    return NextResponse.json({ availableDates: [] });
  }

  const { data: monthBookings } = await supabase
    .from("bookings")
    .select("*")
    .in("staff_id", staffIds)
    .gte("start_at", `${dates[0]}T00:00:00Z`)
    .lt("start_at", `${dates[dates.length - 1]}T23:59:59Z`)
    .neq("status", "cancelled");
  const allBookings = (monthBookings as Booking[]) ?? [];

  const monthBlocks = await fetchTimeBlocks(
    supabase,
    business.id,
    `${dates[0]}T00:00:00Z`,
    `${dates[dates.length - 1]}T23:59:59Z`
  );

  /** Days at or below this many open slots are flagged "limited" in the calendar UI. */
  const LIMITED_SLOT_THRESHOLD = 2;

  const availableDates: string[] = [];
  const limitedDates: string[] = [];
  for (const date of dates) {
    const dayBookings = allBookings.filter((b) => b.start_at.slice(0, 10) === date);
    const dayBlocks = monthBlocks.filter((t) => t.start_at.slice(0, 10) <= date && t.end_at.slice(0, 10) >= date);
    const slots = getAvailableSlots({
      date,
      durationMinutes: svc.duration_minutes,
      bufferMinutes: svc.buffer_minutes,
      staff: staffList,
      bookings: dayBookings,
      timeBlocks: dayBlocks,
      timezone: "UTC",
      now,
    });
    if (slots.length > 0) {
      availableDates.push(date);
      if (slots.length <= LIMITED_SLOT_THRESHOLD) limitedDates.push(date);
    }
  }

  return NextResponse.json({ availableDates, limitedDates });
}
