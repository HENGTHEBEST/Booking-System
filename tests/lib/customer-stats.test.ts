import { describe, it, expect } from "vitest";
import { computeCustomerStats } from "@/lib/customer-stats";
import type { Booking } from "@/lib/types/database";

function makeBooking(overrides: Partial<Booking>): Booking {
  return {
    id: "x", business_id: "b1", service_id: "s1", staff_id: "st1", customer_id: "c1",
    start_at: "2026-01-01T10:00:00Z", end_at: "2026-01-01T10:30:00Z",
    status: "completed", payment_status: "paid", notes: null, created_at: "2026-01-01",
    ...overrides,
  };
}

describe("computeCustomerStats", () => {
  it("counts no-shows and finds the most recent completed visit", () => {
    const bookings = [
      makeBooking({ start_at: "2026-01-01T10:00:00Z", status: "completed" }),
      makeBooking({ start_at: "2026-03-01T10:00:00Z", status: "completed" }),
      makeBooking({ start_at: "2026-02-01T10:00:00Z", status: "no_show" }),
    ];
    const stats = computeCustomerStats(bookings);
    expect(stats.noShowCount).toBe(1);
    expect(stats.lastVisit).toBe("2026-03-01T10:00:00Z");
  });
});
