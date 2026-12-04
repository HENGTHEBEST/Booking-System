import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAvailableSlots } from "@/lib/availability";
import type { Staff, Booking, Service } from "@/lib/types/database";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const businessSlug = searchParams.get("businessSlug");
  const serviceId = searchParams.get("serviceId");
  const staffId = searchParams.get("staffId");
  const date = searchParams.get("date");

  if (!businessSlug || !serviceId || !date) {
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

  let staffQuery = supabase
    .from("staff")
    .select("*, service_staff!inner(service_id)")
    .eq("business_id", business.id)
    .eq("service_staff.service_id", serviceId);
  if (staffId) staffQuery = staffQuery.eq("id", staffId);
  const { data: staff } = await staffQuery;

  const staffIds = (staff as Staff[] | null)?.map((s) => s.id) ?? [];
  const { data: bookings } = await supabase
    .from("bookings")
    .select("*")
    .in("staff_id", staffIds.length ? staffIds : ["00000000-0000-0000-0000-000000000000"])
    .gte("start_at", `${date}T00:00:00Z`)
    .lt("start_at", `${date}T23:59:59Z`)
    .neq("status", "cancelled");

  const slots = getAvailableSlots({
    date,
    durationMinutes: svc.duration_minutes,
    bufferMinutes: svc.buffer_minutes,
    staff: (staff as Staff[]) ?? [],
    bookings: (bookings as Booking[]) ?? [],
    timezone: "UTC",
    now: new Date(),
  });

  return NextResponse.json({ slots });
}
