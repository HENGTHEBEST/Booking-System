import { describe, it, expect } from "vitest";
import { parseWorkingHours } from "@/app/dashboard/staff/validation";

describe("parseWorkingHours", () => {
  it("parses a valid start/end pair", () => {
    expect(parseWorkingHours("monday", "09:00", "17:00")).toEqual({
      monday: { start: "09:00", end: "17:00" },
    });
  });
  it("rejects end before start", () => {
    expect(() => parseWorkingHours("monday", "17:00", "09:00")).toThrow(
      "end time must be after start time"
    );
  });
});
