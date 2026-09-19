import { describe, it, expect } from "vitest";
import { findBookingsNeedingReminder } from "@/lib/reminders";
import type { Booking } from "@/lib/types/database";

function makeBooking(id: string, startAt: string): Booking {
  return {
    id, business_id: "b1", service_id: "s1", staff_id: "st1", customer_id: "c1",
    start_at: startAt, end_at: startAt, status: "confirmed", payment_status: "paid",
    notes: null, created_at: "2026-01-01",
  };
}

describe("findBookingsNeedingReminder", () => {
  it("selects bookings starting in ~24h that have no reminder_24h log entry", () => {
    const now = new Date("2026-09-20T10:00:00Z");
    const bookings = [
      makeBooking("in-24h", "2026-09-21T10:15:00Z"), // within window
      makeBooking("in-2h", "2026-09-20T12:00:00Z"),  // too soon for 24h reminder
      makeBooking("already-sent", "2026-09-21T10:00:00Z"),
    ];
    const log = [{ booking_id: "already-sent", type: "reminder_24h" }];
    const result = findBookingsNeedingReminder(bookings, log, now, "reminder_24h");
    expect(result.map((b) => b.id)).toEqual(["in-24h"]);
  });

  it("selects completed bookings ~2h after end_at for followup", () => {
    const now = new Date("2026-09-20T12:00:00Z");
    const bookings = [
      { ...makeBooking("just-ended", "2026-09-20T09:45:00Z"), end_at: "2026-09-20T10:00:00Z" },
    ];
    const result = findBookingsNeedingReminder(bookings, [], now, "followup");
    expect(result.map((b) => b.id)).toEqual(["just-ended"]);
  });
});
