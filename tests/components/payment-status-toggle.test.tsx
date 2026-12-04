import { describe, it, expect } from "vitest";
import { nextPaymentStatus } from "@/components/booking/PaymentStatusToggle";

describe("nextPaymentStatus", () => {
  it("cycles unpaid -> deposit_paid -> paid -> unpaid", () => {
    expect(nextPaymentStatus("unpaid")).toBe("deposit_paid");
    expect(nextPaymentStatus("deposit_paid")).toBe("paid");
    expect(nextPaymentStatus("paid")).toBe("unpaid");
  });
});
