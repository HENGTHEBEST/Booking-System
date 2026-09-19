import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { findBookingsNeedingReminder } from "@/lib/reminders";
import { Resend } from "resend";
import type { Booking } from "@/lib/types/database";

export const dynamic = "force-dynamic";

interface BookingWithJoins extends Booking {
  services: { name: string };
  businesses: { name: string; slug: string };
  customers: { email: string };
}

export async function GET() {
  const supabase = createAdminClient();
  const now = new Date();
  const windowEnd = new Date(now.getTime() + 25 * 60 * 60 * 1000).toISOString();

  const { data: bookings } = await supabase
    .from("bookings")
    .select("*, services(name), businesses(name, slug), customers(email)")
    .gte("start_at", now.toISOString())
    .lte("start_at", windowEnd)
    .neq("status", "cancelled");

  const bookingsWithJoins = (bookings as BookingWithJoins[] | null) ?? [];

  const { data: log } = await supabase
    .from("notifications_log")
    .select("booking_id, type")
    .in("booking_id", bookingsWithJoins.map((b) => b.id));

  const resend = new Resend(process.env.RESEND_API_KEY);

  for (const type of ["reminder_24h", "reminder_2h"] as const) {
    const due = findBookingsNeedingReminder(bookingsWithJoins, log ?? [], now, type);
    for (const booking of due) {
      const b = booking as BookingWithJoins;
      await resend.emails.send({
        from: "bookings@yourapp.com",
        to: b.customers.email,
        subject: `Reminder: ${b.services.name} at ${b.businesses.name}`,
        html: `<p>Reminder: your ${b.services.name} is coming up at ${new Date(b.start_at).toLocaleString()}.</p>`,
      });
      await supabase.from("notifications_log").insert({ booking_id: b.id, channel: "email", type });
    }
  }

  return NextResponse.json({ ok: true });
}
