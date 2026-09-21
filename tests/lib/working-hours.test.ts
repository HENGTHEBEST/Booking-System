import { describe, it, expect } from "vitest";
import { summarizeWeeklyHours } from "@/lib/working-hours";

describe("summarizeWeeklyHours", () => {
  it("summarizes a contiguous Mon-Fri identical schedule", () => {
    const hours = {
      monday: { start: "09:00", end: "17:00" },
      tuesday: { start: "09:00", end: "17:00" },
      wednesday: { start: "09:00", end: "17:00" },
      thursday: { start: "09:00", end: "17:00" },
      friday: { start: "09:00", end: "17:00" },
    };
    expect(summarizeWeeklyHours(hours)).toBe("Mon–Fri 09:00–17:00");
  });

  it("returns a placeholder for no hours set", () => {
    expect(summarizeWeeklyHours({})).toBe("No hours set");
  });

  it("lists individual days when the schedule isn't a single contiguous block", () => {
    const hours = {
      monday: { start: "09:00", end: "17:00" },
      wednesday: { start: "10:00", end: "14:00" },
    };
    expect(summarizeWeeklyHours(hours)).toBe("Mon 09:00–17:00, Wed 10:00–14:00");
  });
});
