import type { Booking } from "@/lib/types/database";

const WINDOWS: Record<string, { hoursOffset: number; toleranceMinutes: number; relativeTo: "start_at" | "end_at" }> = {
  reminder_24h: { hoursOffset: -24, toleranceMinutes: 30, relativeTo: "start_at" },
  reminder_2h: { hoursOffset: -2, toleranceMinutes: 15, relativeTo: "start_at" },
  followup: { hoursOffset: 2, toleranceMinutes: 30, relativeTo: "end_at" },
};

export function findBookingsNeedingReminder(
  bookings: (Booking & { end_at: string })[],
  log: Array<{ booking_id: string; type: string }>,
  now: Date,
  type: keyof typeof WINDOWS
): Booking[] {
  const window = WINDOWS[type];
  const alreadySent = new Set(log.filter((l) => l.type === type).map((l) => l.booking_id));
  const toleranceMs = window.toleranceMinutes * 60 * 1000;

  return bookings.filter((b) => {
    if (alreadySent.has(b.id)) return false;
    const anchorMs = new Date(b[window.relativeTo]).getTime();
    const targetMs = anchorMs + window.hoursOffset * 60 * 60 * 1000;
    return Math.abs(now.getTime() - targetMs) <= toleranceMs;
  });
}
