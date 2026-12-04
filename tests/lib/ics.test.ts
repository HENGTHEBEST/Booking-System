import { describe, it, expect } from "vitest";
import { generateBookingIcs } from "@/lib/ics";
import type { Booking, Business, Service } from "@/lib/types/database";

describe("generateBookingIcs", () => {
  it("includes the event summary, start, and end in ICS format", () => {
    const ics = generateBookingIcs(
      { id: "b1", start_at: "2026-09-21T14:00:00.000Z", end_at: "2026-09-21T14:30:00.000Z" } as Booking,
      { name: "Joe's Barbershop" } as Business,
      { name: "Haircut" } as Service
    );
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("SUMMARY:Haircut at Joe's Barbershop");
    expect(ics).toContain("DTSTART:20260921T140000Z");
    expect(ics).toContain("DTEND:20260921T143000Z");
    expect(ics).toContain("END:VCALENDAR");
  });
});
