import { describe, it, expect, beforeAll } from "vitest";
import { createClient } from "@supabase/supabase-js";

describe("RLS isolation", () => {
  let businessAOwnerClient: ReturnType<typeof createClient>;
  let businessBId: string;

  beforeAll(async () => {
    // Assumes a local Supabase instance seeded with two businesses/owners
    // via `supabase/seed.ts` (Task 5) before tests run.
    businessAOwnerClient = createClient(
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

  // Un-skipped in Task 5 once seed data (real Supabase auth users) exists.
  it.skip("owner A cannot read business B's staff", async () => {
    const { data, error } = await businessAOwnerClient
      .from("staff")
      .select("*")
      .eq("business_id", businessBId);
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });
});
