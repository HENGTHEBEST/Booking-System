import { describe, it, expect } from "vitest";
import { validateCustomerSignup } from "@/app/customer/signup/validation";

describe("validateCustomerSignup", () => {
  it("rejects a missing name", () => {
    expect(validateCustomerSignup({ name: "", email: "a@b.com", phone: "555", password: "longenough" }))
      .toEqual({ valid: false, error: "Name is required" });
  });
  it("rejects a short password", () => {
    expect(validateCustomerSignup({ name: "Ada", email: "a@b.com", phone: "555", password: "short" }))
      .toEqual({ valid: false, error: "Password must be at least 8 characters" });
  });
  it("accepts valid input", () => {
    expect(validateCustomerSignup({ name: "Ada", email: "a@b.com", phone: "555", password: "longenough" }))
      .toEqual({ valid: true });
  });
});
