import { describe, it, expect } from "vitest";
import { splitBookingsByTab } from "@/app/customer/bookings/tabs";
import type { Booking } from "@/lib/types/database";

function makeBooking(overrides: Partial<Booking>): Booking {
  return {
    id: "x", business_id: "b1", service_id: "s1", staff_id: "st1", customer_id: "c1",
    start_at: "2026-01-01T10:00:00Z", end_at: "2026-01-01T10:30:00Z",
    status: "confirmed", payment_status: "paid", notes: null, created_at: "2026-01-01",
    ...overrides,
  };
}

describe("splitBookingsByTab", () => {
  const now = new Date("2026-06-01T00:00:00Z");

  it("puts future, non-cancelled bookings in upcoming", () => {
    const b = makeBooking({ start_at: "2026-07-01T10:00:00Z" });
    expect(splitBookingsByTab([b], now).upcoming).toEqual([b]);
  });

  it("puts past bookings in past", () => {
    const b = makeBooking({ start_at: "2026-01-01T10:00:00Z" });
    expect(splitBookingsByTab([b], now).past).toEqual([b]);
  });

  it("puts cancelled bookings in cancelled regardless of date", () => {
    const b = makeBooking({ start_at: "2026-07-01T10:00:00Z", status: "cancelled" });
    expect(splitBookingsByTab([b], now).cancelled).toEqual([b]);
  });
});
