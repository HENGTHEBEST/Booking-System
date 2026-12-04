import type { Booking } from "@/lib/types/database";

export function splitBookingsByTab(
  bookings: Booking[],
  now: Date
): { upcoming: Booking[]; past: Booking[]; cancelled: Booking[] } {
  const upcoming: Booking[] = [];
  const past: Booking[] = [];
  const cancelled: Booking[] = [];

  for (const b of bookings) {
    if (b.status === "cancelled") {
      cancelled.push(b);
    } else if (new Date(b.start_at) >= now) {
      upcoming.push(b);
    } else {
      past.push(b);
    }
  }

  return { upcoming, past, cancelled };
}
