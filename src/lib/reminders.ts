import type { Booking } from "@/lib/types/database";

const WINDOWS: Record<string, { hoursBefore: number; toleranceMinutes: number }> = {
  reminder_24h: { hoursBefore: 24, toleranceMinutes: 30 },
  reminder_2h: { hoursBefore: 2, toleranceMinutes: 15 },
};

export function findBookingsNeedingReminder(
  bookings: Booking[],
  log: Array<{ booking_id: string; type: string }>,
  now: Date,
  type: "reminder_24h" | "reminder_2h"
): Booking[] {
  const window = WINDOWS[type];
  const alreadySent = new Set(log.filter((l) => l.type === type).map((l) => l.booking_id));
  const targetMs = now.getTime() + window.hoursBefore * 60 * 60 * 1000;
  const toleranceMs = window.toleranceMinutes * 60 * 1000;

  return bookings.filter((b) => {
    if (alreadySent.has(b.id)) return false;
    const startMs = new Date(b.start_at).getTime();
    return Math.abs(startMs - targetMs) <= toleranceMs;
  });
}
