import { describe, it, expect, vi } from "vitest";

vi.mock("@/lib/supabase/server", () => ({
  createServerClient: vi.fn(async () => ({
    auth: { getUser: async () => ({ data: { user: null } }) },
  })),
}));

describe("getCurrentBusiness", () => {
  it("returns null when no user is authenticated", async () => {
    const { getCurrentBusiness } = await import("@/lib/current-business");
    expect(await getCurrentBusiness()).toBeNull();
  });
});
