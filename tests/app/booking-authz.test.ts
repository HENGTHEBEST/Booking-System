import { describe, it, expect, vi } from "vitest";

const mockBooking = { id: "b1", customer_id: "cust-1", business_id: "biz-1", status: "confirmed" };

function mockAdminClient() {
  return {
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          single: async () => ({ data: mockBooking, error: null }),
          maybeSingle: async () => ({ data: mockBooking, error: null }),
        }),
      }),
      update: () => ({
        eq: () => ({
          select: () => ({ single: async () => ({ data: { ...mockBooking, status: "cancelled" }, error: null }) }),
        }),
      }),
    }),
  };
}

describe("PATCH /api/bookings/[id] authorization", () => {
  it("rejects cancel from an unauthenticated caller", async () => {
    vi.doMock("@/lib/supabase/server", () => ({
      createServerClient: async () => ({ auth: { getUser: async () => ({ data: { user: null } }) } }),
    }));
    vi.doMock("@/lib/supabase/admin", () => ({ createAdminClient: () => mockAdminClient() }));
    vi.doMock("@/lib/current-business", () => ({ getCurrentBusiness: async () => null }));

    const { PATCH } = await import("@/app/api/bookings/[id]/route");
    const req = new Request("http://localhost/api/bookings/b1", {
      method: "PATCH",
      body: JSON.stringify({ action: "cancel" }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: "b1" }) });
    expect(res.status).toBe(401);
    vi.doUnmock("@/lib/supabase/server");
    vi.doUnmock("@/lib/supabase/admin");
    vi.doUnmock("@/lib/current-business");
    vi.resetModules();
  });

  it("allows cancel from the customer who owns the booking", async () => {
    vi.doMock("@/lib/supabase/server", () => ({
      createServerClient: async () => ({ auth: { getUser: async () => ({ data: { user: { id: "user-1" } } }) } }),
    }));
    vi.doMock("@/lib/supabase/admin", () => ({
      createAdminClient: () => ({
        from: (table: string) => {
          if (table === "customers") {
            return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { id: "cust-1", user_id: "user-1" }, error: null }) }) }) };
          }
          return mockAdminClient().from(table);
        },
      }),
    }));
    vi.doMock("@/lib/current-business", () => ({ getCurrentBusiness: async () => null }));

    const { PATCH } = await import("@/app/api/bookings/[id]/route");
    const req = new Request("http://localhost/api/bookings/b1", {
      method: "PATCH",
      body: JSON.stringify({ action: "cancel" }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: "b1" }) });
    const data = await res.json();
    expect(data.status).toBe("cancelled");
    vi.doUnmock("@/lib/supabase/server");
    vi.doUnmock("@/lib/supabase/admin");
    vi.doUnmock("@/lib/current-business");
    vi.resetModules();
  });
});
