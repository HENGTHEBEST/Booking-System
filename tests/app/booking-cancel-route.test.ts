import { describe, it, expect, vi } from "vitest";

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: () => ({
      update: () => ({
        eq: () => ({
          select: () => ({
            single: async () => ({ data: { id: "b1", status: "cancelled" }, error: null }),
          }),
        }),
      }),
    }),
  }),
}));
vi.mock("@/lib/notifications/telegram", () => ({ sendTelegramMessage: vi.fn() }));

describe("PATCH /api/bookings/[id]", () => {
  it("sets status to cancelled on cancel action", async () => {
    const { PATCH } = await import("@/app/api/bookings/[id]/route");
    const req = new Request("http://localhost/api/bookings/b1", {
      method: "PATCH",
      body: JSON.stringify({ action: "cancel" }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: "b1" }) });
    const data = await res.json();
    expect(data.status).toBe("cancelled");
  });
});
