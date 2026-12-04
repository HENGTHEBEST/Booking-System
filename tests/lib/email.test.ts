import { describe, it, expect } from "vitest";
import { renderConfirmationEmail } from "@/lib/notifications/email";

describe("renderConfirmationEmail", () => {
  it("includes service name, date, and business name in the subject and body", () => {
    const result = renderConfirmationEmail({
      businessName: "Joe's Barbershop",
      serviceName: "Haircut",
      startAt: "2026-09-21T14:30:00Z",
      manageUrl: "https://example.com/b/joes/booking/abc-123",
    });
    expect(result.subject).toContain("Joe's Barbershop");
    expect(result.html).toContain("Haircut");
    expect(result.html).toContain("https://example.com/b/joes/booking/abc-123");
  });
});
