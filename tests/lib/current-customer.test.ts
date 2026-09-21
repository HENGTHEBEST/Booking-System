import { describe, it, expect, vi } from "vitest";

vi.mock("@/lib/supabase/server", () => ({
  createServerClient: vi.fn(async () => ({
    auth: { getUser: async () => ({ data: { user: null } }) },
  })),
}));

describe("getCurrentCustomer", () => {
  it("returns null when no user is authenticated", async () => {
    const { getCurrentCustomer } = await import("@/lib/current-customer");
    expect(await getCurrentCustomer()).toBeNull();
  });
});
