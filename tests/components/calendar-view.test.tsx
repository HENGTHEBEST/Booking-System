import { describe, it, expect } from "vitest";
import { groupBookingsByDay } from "@/components/dashboard/CalendarView";
import type { Booking } from "@/lib/types/database";

function makeBooking(startAt: string): Booking {
  return {
    id: startAt, business_id: "b1", service_id: "s1", staff_id: "st1", customer_id: "c1",
    start_at: startAt, end_at: startAt, status: "confirmed", payment_status: "paid",
    notes: null, created_at: startAt,
  };
}

describe("groupBookingsByDay", () => {
  it("groups bookings by their date, sorted within the day", () => {
    const bookings = [
      makeBooking("2026-09-21T14:00:00Z"),
      makeBooking("2026-09-21T09:00:00Z"),
      makeBooking("2026-09-22T10:00:00Z"),
    ];
    const grouped = groupBookingsByDay(bookings);
    expect([...grouped.keys()]).toEqual(["2026-09-21", "2026-09-22"]);
    expect(grouped.get("2026-09-21")!.map((b) => b.start_at)).toEqual([
      "2026-09-21T09:00:00Z",
      "2026-09-21T14:00:00Z",
    ]);
  });
});
