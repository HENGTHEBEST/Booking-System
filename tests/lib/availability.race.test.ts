import { describe, it, expect } from "vitest";
import { createAdminClient } from "@/lib/supabase/admin";

// Requires `npm run dev` running against a local Supabase instance seeded per
// Task 5 — an integration test, not part of the default `vitest run` unit
// suite. Skipped here: no local Supabase/dev server is provisioned in this
// environment (see SDD ledger, Task 3/5 notes).
describe.skip("booking creation race condition", () => {
  it("only one of two concurrent requests for the same slot succeeds", async () => {
    const payload = {
      businessSlug: "business-a",
      serviceId: process.env.TEST_SERVICE_ID,
      staffId: process.env.TEST_STAFF_ID,
      date: "2026-09-21",
      time: "09:00",
      name: "Race Test",
      email: "race@test.local",
    };

    const [res1, res2] = await Promise.all([
      fetch("http://localhost:3000/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
      fetch("http://localhost:3000/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
    ]);

    const statuses = [res1.status, res2.status].sort();
    expect(statuses).toEqual([201, 409]);

    const supabase = createAdminClient();
    const { count } = await supabase
      .from("bookings")
      .select("*", { count: "exact", head: true })
      .eq("customer_id", "race@test.local"); // simplified for illustration
    expect(count).toBe(1);
  });
});
