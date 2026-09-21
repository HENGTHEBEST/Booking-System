import { describe, it, expect } from "vitest";
import { getAvailableSlots } from "@/lib/availability";
import type { Staff, Booking } from "@/lib/types/database";

function makeStaff(overrides: Partial<Staff> = {}): Staff {
  return {
    id: "staff-1",
    business_id: "biz-1",
    user_id: null,
    name: "Alex",
    role: null,
    photo_url: null,
    bio: null,
    working_hours: { monday: { start: "09:00", end: "12:00" } },
    breaks: [],
    days_off: [],
    telegram_chat_id: null,
    telegram_invite_token: "tok",
    created_at: "2026-01-01",
    ...overrides,
  };
}

describe("getAvailableSlots", () => {
  it("generates slots across working hours in duration increments", () => {
    const slots = getAvailableSlots({
      date: "2026-09-21", // a Monday
      durationMinutes: 60,
      bufferMinutes: 0,
      staff: [makeStaff()],
      bookings: [],
      timezone: "UTC",
      now: new Date("2026-09-01T00:00:00Z"),
    });
    expect(slots.map((s) => s.time)).toEqual(["09:00", "10:00", "11:00"]);
  });

  it("excludes an existing booking, padded by buffer", () => {
    const bookings: Booking[] = [
      {
        id: "b1", business_id: "biz-1", service_id: "s1", staff_id: "staff-1",
        customer_id: "c1", start_at: "2026-09-21T10:00:00Z", end_at: "2026-09-21T10:30:00Z",
        status: "confirmed", payment_status: "paid", notes: null, created_at: "2026-01-01",
      },
    ];
    const slots = getAvailableSlots({
      date: "2026-09-21",
      durationMinutes: 30,
      bufferMinutes: 15,
      staff: [makeStaff({ working_hours: { monday: { start: "09:00", end: "12:00" } } })],
      bookings,
      timezone: "UTC",
      now: new Date("2026-09-01T00:00:00Z"),
    });
    // 10:00 slot is booked; buffer blocks 09:45 and 10:15-10:45 too
    expect(slots.some((s) => s.time === "10:00")).toBe(false);
    expect(slots.some((s) => s.time === "09:45")).toBe(false);
  });

  it("respects days_off", () => {
    const slots = getAvailableSlots({
      date: "2026-09-21",
      durationMinutes: 60,
      bufferMinutes: 0,
      staff: [makeStaff({ days_off: ["2026-09-21"] })],
      bookings: [],
      timezone: "UTC",
      now: new Date("2026-09-01T00:00:00Z"),
    });
    expect(slots).toEqual([]);
  });

  it("merges availability across multiple staff", () => {
    const staffA = makeStaff({ id: "a", working_hours: { monday: { start: "09:00", end: "10:00" } } });
    const staffB = makeStaff({ id: "b", working_hours: { monday: { start: "10:00", end: "11:00" } } });
    const slots = getAvailableSlots({
      date: "2026-09-21",
      durationMinutes: 60,
      bufferMinutes: 0,
      staff: [staffA, staffB],
      bookings: [],
      timezone: "UTC",
      now: new Date("2026-09-01T00:00:00Z"),
    });
    expect(slots.map((s) => s.time)).toEqual(["09:00", "10:00"]);
    expect(slots.find((s) => s.time === "09:00")?.availableStaffIds).toEqual(["a"]);
    expect(slots.find((s) => s.time === "10:00")?.availableStaffIds).toEqual(["b"]);
  });

  it("drops past slots relative to now", () => {
    // Working hours are 09:00-12:00 in 60-min slots (09:00, 10:00, 11:00).
    // At 10:30, only 11:00 is still in the future.
    const slots = getAvailableSlots({
      date: "2026-09-21",
      durationMinutes: 60,
      bufferMinutes: 0,
      staff: [makeStaff()],
      bookings: [],
      timezone: "UTC",
      now: new Date("2026-09-21T10:30:00Z"),
    });
    expect(slots.map((s) => s.time)).toEqual(["11:00"]);
  });
});
