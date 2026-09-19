// supabase/seed.ts
// Run with: npx tsx supabase/seed.ts
// Creates two sign-in-capable test owners via the Supabase admin API (a raw
// `insert into auth.users` cannot set encrypted_password/instance_id/etc.,
// so it would leave password sign-in unusable — see SDD ledger ruling for
// this plan, Task 5), then seeds their businesses.
import { createAdminClient } from "@/lib/supabase/admin";

const OWNERS = [
  {
    email: "owner-a@test.local",
    password: "test-password-123",
    business: {
      id: "aaaaaaaa-0000-0000-0000-000000000001",
      slug: "business-a",
      name: "Business A Barbershop",
      industry_template: "barber" as const,
    },
  },
  {
    email: "owner-b@test.local",
    password: "test-password-123",
    business: {
      id: "bbbbbbbb-0000-0000-0000-000000000002",
      slug: "business-b",
      name: "Business B Clinic",
      industry_template: "clinic" as const,
    },
  },
];

async function main() {
  const supabase = createAdminClient();

  for (const owner of OWNERS) {
    const { data: userData, error: userError } = await supabase.auth.admin.createUser({
      email: owner.email,
      password: owner.password,
      email_confirm: true,
    });
    if (userError || !userData.user) {
      throw new Error(`Failed to create ${owner.email}: ${userError?.message}`);
    }

    const { error: businessError } = await supabase.from("businesses").upsert({
      id: owner.business.id,
      slug: owner.business.slug,
      name: owner.business.name,
      industry_template: owner.business.industry_template,
      timezone: "UTC",
      owner_user_id: userData.user.id,
    });
    if (businessError) {
      throw new Error(`Failed to seed business ${owner.business.slug}: ${businessError.message}`);
    }
  }
}

main()
  .then(() => {
    console.log("Seed complete");
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
