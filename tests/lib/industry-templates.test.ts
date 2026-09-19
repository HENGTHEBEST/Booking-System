import { describe, it, expect } from "vitest";
import { getIndustryTemplate } from "@/lib/industry-templates";

describe("getIndustryTemplate", () => {
  it("returns 'Session' terminology and default services for photographer", () => {
    const config = getIndustryTemplate("photographer");
    expect(config.bookingNoun).toBe("Session");
    expect(config.defaultServices[0].name).toBe("Portrait Session");
  });

  it("returns 'Meeting' terminology for consultant", () => {
    expect(getIndustryTemplate("consultant").bookingNoun).toBe("Meeting");
  });
});
