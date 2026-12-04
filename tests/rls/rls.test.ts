import { describe, it, expect, beforeAll } from "vitest";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types/database";

describe("RLS isolation", () => {
  let businessAOwnerClient: ReturnType<typeof createClient<Database>>;
  let businessBId: string;

  beforeAll(async () => {
    // Assumes a local Supabase instance seeded with two businesses/owners
    // via `supabase/seed.ts` (Task 5) before tests run.
    businessAOwnerClient = createClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    await businessAOwnerClient.auth.signInWithPassword({
      email: "owner-a@test.local",
      password: "test-password-123",
    });
    const { data } = await businessAOwnerClient
      .from("businesses")
      .select("id")
      .eq("slug", "business-b")
      .maybeSingle();
    businessBId = (data as { id: string } | null)?.id as string;
  });

  it("owner A cannot read business B's staff", async () => {
    const { data, error } = await businessAOwnerClient
      .from("staff")
      .select("*")
      .eq("business_id", businessBId);
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  it("owner A cannot read business B's services", async () => {
    const { data } = await businessAOwnerClient.from("services").select("*").eq("business_id", businessBId);
    expect(data).toEqual([]);
  });

  it("owner A cannot read business B's bookings", async () => {
    const { data } = await businessAOwnerClient.from("bookings").select("*").eq("business_id", businessBId);
    expect(data).toEqual([]);
  });

  it("owner A cannot write to business B's customers", async () => {
    const { error } = await businessAOwnerClient
      .from("customers")
      .insert({ business_id: businessBId, name: "x", email: "x@test.local" });
    expect(error).not.toBeNull();
  });
});
