import { describe, it, expect } from "vitest";
import { filterBusinesses } from "@/app/customer/marketplace/filter";
import type { Business } from "@/lib/types/database";

function makeBusiness(overrides: Partial<Business>): Business {
  return {
    id: "b1", slug: "b1", name: "Joe's Barbershop", industry_template: "barber",
    logo_url: null, cover_image_url: null, timezone: "UTC", opening_hours: {}, booking_policy: null,
    cancellation_policy: null, owner_user_id: "u1", created_at: "2026-01-01",
    ...overrides,
  };
}

describe("filterBusinesses", () => {
  it("filters by industry template", () => {
    const businesses = [
      makeBusiness({ id: "a", industry_template: "barber" }),
      makeBusiness({ id: "b", industry_template: "clinic" }),
    ];
    expect(filterBusinesses(businesses, "", "clinic").map((b) => b.id)).toEqual(["b"]);
  });

  it("filters by name search, case-insensitive", () => {
    const businesses = [
      makeBusiness({ id: "a", name: "Joe's Barbershop" }),
      makeBusiness({ id: "b", name: "Downtown Clinic" }),
    ];
    expect(filterBusinesses(businesses, "joe", "all").map((b) => b.id)).toEqual(["a"]);
  });

  it("returns everything when query is empty and filter is 'all'", () => {
    const businesses = [makeBusiness({ id: "a" }), makeBusiness({ id: "b" })];
    expect(filterBusinesses(businesses, "", "all")).toHaveLength(2);
  });
});
