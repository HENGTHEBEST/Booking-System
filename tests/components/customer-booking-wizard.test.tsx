import { describe, it, expect } from "vitest";
import { pickBookableStaff } from "@/components/customer/BookingWizard";
import type { Staff, ServiceStaff } from "@/lib/types/database";

function makeStaff(id: string): Staff {
  return {
    id, business_id: "b1", user_id: null, name: `Staff ${id}`, role: null,
    photo_url: null, bio: null, working_hours: {}, breaks: [], days_off: [],
    telegram_chat_id: null, telegram_invite_token: "tok", created_at: "2026-01-01",
  };
}

describe("pickBookableStaff", () => {
  it("returns only staff linked to the given service", () => {
    const staff = [makeStaff("a"), makeStaff("b")];
    const links: ServiceStaff[] = [{ service_id: "s1", staff_id: "a" }];
    expect(pickBookableStaff(staff, "s1", links).map((s) => s.id)).toEqual(["a"]);
  });

  it("returns everyone when there are no links recorded for the service (unrestricted)", () => {
    const staff = [makeStaff("a"), makeStaff("b")];
    expect(pickBookableStaff(staff, "s1", []).map((s) => s.id)).toEqual(["a", "b"]);
  });
});
