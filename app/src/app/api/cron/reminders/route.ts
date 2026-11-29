import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { findBookingsNeedingReminder } from "@/lib/reminders";
import { sendTelegramMessage } from "@/lib/notifications/telegram";
import { Resend } from "resend";
import type { Booking, Staff } from "@/lib/types/database";

export const dynamic = "force-dynamic";

interface BookingWithJoins extends Booking {
  services: { name: string };
  businesses: { name: string; slug: string };
  customers: { email: string };
}

// The daily staff digest fires once per day, in the same 15-minute cron tick
// that covers this hour (see supabase/functions/reminders-cron). Chosen as
// 8am UTC — the plan calls for "gated by now's hour" without specifying
// which; no spec detail pins down a time, so this is a placeholder businesses
// can't yet configure per-timezone (V1 gap, same category as the plan's own
// UTC-only availability engine).
const DAILY_DIGEST_HOUR = 8;

export async function GET(request: NextRequest) {
  if (!process.env.CRON_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const now = new Date();
  const windowEnd = new Date(now.getTime() + 25 * 60 * 60 * 1000).toISOString();
  const windowStart = new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString();

  const { data: bookings } = await supabase
    .from("bookings")
    .select("*, services(name), businesses(name, slug), customers(email)")
    .gte("start_at", windowStart)
    .lte("start_at", windowEnd)
    .neq("status", "cancelled");

  const bookingsWithJoins = (bookings as BookingWithJoins[] | null) ?? [];

  const { data: log } = await supabase
    .from("notifications_log")
    .select("booking_id, type")
    .in("booking_id", bookingsWithJoins.map((b) => b.id));

  const resend = new Resend(process.env.RESEND_API_KEY);

  for (const type of ["reminder_24h", "reminder_2h", "followup"] as const) {
    const due = findBookingsNeedingReminder(bookingsWithJoins, log ?? [], now, type);
    for (const booking of due) {
      const b = booking as BookingWithJoins;
      const isFollowup = type === "followup";
      await resend.emails.send({
        from: process.env.EMAIL_FROM ?? "onboarding@resend.dev",
        to: b.customers.email,
        subject: isFollowup
          ? `How was your ${b.services.name} at ${b.businesses.name}?`
          : `Reminder: ${b.services.name} at ${b.businesses.name}`,
        html: isFollowup
          ? `<p>Thanks for visiting ${b.businesses.name}! We'd love to hear how your ${b.services.name} went.</p>`
          : `<p>Reminder: your ${b.services.name} is coming up at ${new Date(b.start_at).toLocaleString()}.</p>`,
      });
      await supabase.from("notifications_log").insert({ booking_id: b.id, channel: "email", type });
    }
  }

  if (now.getUTCHours() === DAILY_DIGEST_HOUR) {
    await sendDailyStaffDigest(supabase, now);
  }

  return NextResponse.json({ ok: true });
}

async function sendDailyStaffDigest(
  supabase: ReturnType<typeof createAdminClient>,
  now: Date
): Promise<void> {
  const dayStart = `${now.toISOString().slice(0, 10)}T00:00:00Z`;
  const dayEnd = `${now.toISOString().slice(0, 10)}T23:59:59Z`;

  const { data: todaysBookings } = await supabase
    .from("bookings")
    .select("*, services(name), customers(email)")
    .gte("start_at", dayStart)
    .lte("start_at", dayEnd)
    .neq("status", "cancelled");

  const { data: staff } = await supabase
    .from("staff")
    .select("*")
    .not("telegram_chat_id", "is", null);

  const digestType = "staff_alert" as const;
  // notifications_log.booking_id is a real foreign key into bookings, so the
  // digest's dedup marker is logged against that day's first booking for the
  // staff member, not a synthetic key — one row per (staff, day) in practice
  // since each staff member's first booking of the day is stable.
  const { data: alreadySent } = await supabase
    .from("notifications_log")
    .select("booking_id")
    .eq("type", digestType)
    .gte("sent_at", dayStart);
  const alreadySentBookingIds = new Set((alreadySent ?? []).map((row) => row.booking_id));

  for (const staffMember of (staff as Staff[] | null) ?? []) {
    const staffBookings = ((todaysBookings as (Booking & { services: { name: string } })[] | null) ?? []).filter(
      (b) => b.staff_id === staffMember.id
    );
    if (!staffBookings.length || !staffMember.telegram_chat_id) continue;
    if (staffBookings.some((b) => alreadySentBookingIds.has(b.id))) continue;

    const lines = staffBookings
      .map((b) => `${new Date(b.start_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · ${b.services.name}`)
      .join("\n");
    await sendTelegramMessage(staffMember.telegram_chat_id, `Today's bookings:\n${lines}`);
    await supabase.from("notifications_log").insert({
      booking_id: staffBookings[0].id,
      channel: "telegram",
      type: digestType,
    });
  }
}
