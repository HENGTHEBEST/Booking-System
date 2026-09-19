import { describe, it, expect } from "vitest";
import { validateServiceInput } from "@/app/dashboard/services/validation";

describe("validateServiceInput", () => {
  it("rejects zero or negative duration", () => {
    expect(validateServiceInput({ name: "Cut", duration_minutes: 0, price_cents: 100 }))
      .toEqual({ valid: false, error: "Duration must be greater than 0" });
  });
  it("accepts valid input", () => {
    expect(validateServiceInput({ name: "Cut", duration_minutes: 30, price_cents: 100 }))
      .toEqual({ valid: true });
  });
});
