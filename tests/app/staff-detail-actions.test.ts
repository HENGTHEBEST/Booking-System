import { describe, it, expect } from "vitest";
import { buildWorkingHoursPatch } from "@/app/dashboard/staff/[staffId]/validation";

describe("buildWorkingHoursPatch", () => {
  it("adds a day's hours when enabled", () => {
    const current = { monday: { start: "09:00", end: "17:00" } };
    expect(buildWorkingHoursPatch(current, "tuesday", true, "10:00", "18:00")).toEqual({
      monday: { start: "09:00", end: "17:00" },
      tuesday: { start: "10:00", end: "18:00" },
    });
  });

  it("removes a day's hours when disabled", () => {
    const current = { monday: { start: "09:00", end: "17:00" }, tuesday: { start: "10:00", end: "18:00" } };
    expect(buildWorkingHoursPatch(current, "tuesday", false, "10:00", "18:00")).toEqual({
      monday: { start: "09:00", end: "17:00" },
    });
  });

  it("rejects end before start when enabling a day", () => {
    expect(() => buildWorkingHoursPatch({}, "monday", true, "17:00", "09:00")).toThrow(
      "end time must be after start time"
    );
  });
});
