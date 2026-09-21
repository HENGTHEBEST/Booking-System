# Aptly Marketplace Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the single-tenant booking app into a two-sided marketplace: real customer accounts, a business directory, explicit staff selection in booking, a staff schedule detail page, and the Stitch-generated design system applied consistently.

**Architecture:** Same Next.js 14 App Router + Supabase stack. Customer identity reuses `auth.users` via a new `customers.user_id` column (no new tables). The old guest-checkout public routes (`/b/[businessSlug]/**`) are deleted and replaced by an authenticated `/customer/**` namespace that mirrors the existing `/dashboard/**` pattern (a `getCurrentCustomer()` helper parallel to `getCurrentBusiness()`).

**Tech Stack:** Unchanged — Next.js 14, TypeScript strict, Supabase (Postgres/Auth), Tailwind, Vitest.

**Spec:** `docs/superpowers/specs/2026-09-21-marketplace-expansion-design.md` (and the customer-facing sections supersede `docs/superpowers/specs/2026-09-19-booking-mvp-design.md`).

## Global Constraints

- TypeScript strict mode; no `any` in application code (existing project rule).
- Every business-scoped table keeps its RLS policy; new customer self-service policies follow the existing `is_business_member()` pattern (spec §9/§4 of the original spec, §9 of this plan's spec).
- No Stripe/payment gateway; `payment_status` stays a manual toggle (original spec §7/§10).
- No SMS; email (Resend) for customers, Telegram for staff/owners (original spec §8).
- Design tokens: Plus Jakarta Sans (headings) + Inter (body), canvas `#F9FAFB`, card `#FFFFFF`, text `#09090B`/`#71717A`/`#A1A1AA`, borders `#E4E4E7`/`#D4D4D8`, error `#BA1A1A`, 4px radius (controls) / 8px (cards) / full pill (status only) — spec §8.
- No-show keeps a reserved filled-red pill, distinct from cancelled's dashed-muted treatment — spec §8 (deliberate deviation from the raw mockup).
- A known pitfall from the original build, avoid repeating it: any file with `"use server"` at the top may only export async functions — pure/sync helpers go in a sibling file, never in the same file as server actions. Route handler files (`route.ts`) may only export recognized HTTP method functions and route config (`dynamic`, etc.) — pure helpers go in `src/lib/*`, never in `route.ts`.
- Guard every `.single()`/`.maybeSingle()` result that can legitimately be missing with an explicit null check (`notFound()` in pages, an error response in API routes) — `strict` mode flags the unchecked access.
- Run `npx tsc --noEmit`, the relevant `npx vitest run <file>`, and `npm run build` after every task before committing (matches the discipline used for the original 22-task build).

---

## File Structure

```
supabase/migrations/0003_marketplace.sql   customers.user_id, staff.photo_url/bio, customer RLS policies
src/lib/types/database.ts                  MODIFY: Customer.user_id, Staff.photo_url/bio already present; Database Insert types
src/lib/current-customer.ts                getCurrentCustomer()
src/lib/ics.ts                             generateBookingIcs() pure function
src/lib/working-hours.ts                   pure weekly-hours-editor parsing (shared by staff detail form)

src/app/layout.tsx                         MODIFY: Plus Jakarta Sans + Inter
tailwind.config.ts                         MODIFY: new color tokens

src/app/page.tsx                           MODIFY: real landing page (two CTAs)

src/app/customer/layout.tsx                nav shell (Marketplace / My Bookings / Account)
src/app/customer/signup/page.tsx           
src/app/customer/signup/actions.ts
src/app/customer/login/page.tsx
src/app/customer/login/actions.ts
src/app/customer/marketplace/page.tsx      search + filter by industry_template
src/app/customer/shops/[businessSlug]/page.tsx
src/app/customer/shops/[businessSlug]/book/page.tsx
src/components/customer/BookingWizard.tsx  staff-selection-aware wizard (replaces src/components/booking/BookingWizard.tsx)
src/app/customer/bookings/page.tsx         My Bookings (upcoming/past/cancelled)
src/app/customer/bookings/actions.ts       cancel, generate .ics
src/app/customer/account/page.tsx
src/app/customer/account/actions.ts

src/app/api/bookings/route.ts              MODIFY: require customer auth, explicit staffId
src/app/api/bookings/[id]/route.ts         MODIFY: authorization checks

src/app/dashboard/staff/page.tsx           MODIFY: list-only cards, link to detail
src/app/dashboard/staff/actions.ts         MODIFY: split create vs update
src/app/dashboard/staff/validation.ts      MODIFY: add hours-editor parsing re-export
src/app/dashboard/staff/[staffId]/page.tsx  detail: profile+schedule editor + today/upcoming bookings
src/app/dashboard/staff/[staffId]/actions.ts

DELETE: src/app/b/[businessSlug]/page.tsx
DELETE: src/app/b/[businessSlug]/book/page.tsx
DELETE: src/app/b/[businessSlug]/booking/[bookingId]/page.tsx
DELETE: src/components/booking/BookingWizard.tsx
DELETE: src/components/booking/CancelBookingButton.tsx
DELETE: tests/app/booking-cancel-route.test.ts (superseded by a new authz-aware test)

tests/lib/ics.test.ts
tests/lib/working-hours.test.ts
tests/lib/current-customer.test.ts
tests/app/customer-signup-actions.test.ts
tests/app/booking-authz.test.ts            (replaces booking-cancel-route.test.ts)
tests/app/staff-detail-actions.test.ts
```

---

### Task 1: Database migration — customer accounts + staff profile fields + RLS

**Files:**
- Create: `supabase/migrations/0003_marketplace.sql`
- Modify: `src/lib/types/database.ts`
- Test: none (schema task — verified by `tsc --noEmit` against the updated types and by Task 2's RLS-dependent code compiling)

**Interfaces:**
- Produces: `customers.user_id` (nullable uuid FK to `auth.users`), `staff.bio` (nullable text) — `staff.photo_url` already exists in the schema from the original plan. New RLS policies `"customers read own rows"`, `"customers update own rows"`, `"customers read own bookings"`.

- [ ] **Step 1: Write the migration**

```sql
-- supabase/migrations/0003_marketplace.sql
alter table customers add column user_id uuid references auth.users(id);
alter table staff add column bio text;

create index on customers (user_id);

-- Customer self-service RLS: a customer reads/updates only their own
-- business-scoped customer rows (one per business they've used), and reads
-- only bookings that belong to a customer row they own.
create policy "customers read own rows" on customers
  for select using (user_id = auth.uid());
create policy "customers update own rows" on customers
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "customers read own bookings" on bookings
  for select using (
    exists (select 1 from customers c where c.id = customer_id and c.user_id = auth.uid())
  );
```

- [ ] **Step 2: Apply it** (manually via the Supabase SQL Editor, or `supabase db push` against a linked project — no local instance is assumed available, matching how migrations 0001/0002 were applied in this project)

- [ ] **Step 3: Update the hand-written types**

In `src/lib/types/database.ts`, update the `Customer` and `Staff` type aliases and their `Database` `Insert` column lists:

```ts
export type Customer = {
  id: string;
  business_id: string;
  name: string;
  email: string;
  phone: string | null;
  notes: string | null;
  custom_fields: Record<string, string>;
  user_id: string | null;
  created_at: string;
}
```

```ts
export type Staff = {
  id: string;
  business_id: string;
  user_id: string | null;
  name: string;
  role: string | null;
  photo_url: string | null;
  bio: string | null;
  working_hours: Record<string, { start: string; end: string } | null>;
  breaks: Array<{ day: string; start: string; end: string }>;
  days_off: string[];
  telegram_chat_id: string | null;
  telegram_invite_token: string;
  created_at: string;
}
```

In the `Database` type's `Tables`, add `"user_id"` to `customers`'s `WithDefaults` key list and add `"bio"` to `staff`'s:

```ts
      staff: Table<
        Staff,
        WithDefaults<
          Staff,
          | "id"
          | "created_at"
          | "user_id"
          | "role"
          | "photo_url"
          | "bio"
          | "working_hours"
          | "breaks"
          | "days_off"
          | "telegram_chat_id"
          | "telegram_invite_token"
        >
      >;
```

```ts
      customers: Table<Customer, WithDefaults<Customer, "id" | "created_at" | "phone" | "notes" | "custom_fields" | "user_id">>;
```

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit`
Expected: clean (no other file references `Customer`/`Staff` in a way that breaks — the new fields are additive and optional-on-insert).

- [ ] **Step 5: Commit**

```bash
git add supabase/migrations/0003_marketplace.sql src/lib/types/database.ts
git commit -m "feat: add customer accounts and staff bio to schema"
```

---

### Task 2: `getCurrentCustomer()` helper

**Files:**
- Create: `src/lib/current-customer.ts`
- Test: `tests/lib/current-customer.test.ts`

**Interfaces:**
- Consumes: `createServerClient()` (existing), `Customer` type (Task 1).
- Produces: `getCurrentCustomer(): Promise<Customer | null>` — resolves the signed-in customer's **most recent** business-scoped row (a customer may have several, one per business; this returns *a* representative row carrying their `user_id`/name/email/phone for display, not tied to one business). Consumed by every `/customer/**` page.

- [ ] **Step 1: Write the failing test**

```ts
// tests/lib/current-customer.test.ts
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
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/lib/current-customer.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement**

```ts
// src/lib/current-customer.ts
import { createServerClient } from "@/lib/supabase/server";
import type { Customer } from "@/lib/types/database";

export async function getCurrentCustomer(): Promise<Customer | null> {
  const supabase = await createServerClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return null;

  const { data } = await supabase
    .from("customers")
    .select("*")
    .eq("user_id", userData.user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (data as Customer) ?? null;
}
```

- [ ] **Step 4: Run it to verify it passes**

Run: `npx vitest run tests/lib/current-customer.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/current-customer.ts tests/lib/current-customer.test.ts
git commit -m "feat: add getCurrentCustomer helper"
```

---

### Task 3: Customer signup + login

**Files:**
- Create: `src/app/customer/signup/page.tsx`, `src/app/customer/signup/actions.ts`
- Create: `src/app/customer/login/page.tsx`, `src/app/customer/login/actions.ts`
- Test: `tests/app/customer-signup-actions.test.ts`

**Interfaces:**
- Consumes: `createServerClient()` (Task 2's file imports it too), `slugify`-style pure-helper pattern is not needed here (no slug for customers).
- Produces: `createCustomerAccount(formData): Promise<void>` (redirects to `/customer/marketplace`), `customerLogin(formData): Promise<void>` (redirects to `/customer/marketplace`). No other task calls these directly — they're form actions.

A customer signing up creates the `auth.users` row via `supabase.auth.signUp`, but does **not** create a `customers` row yet — that row is created (or updated) the first time they actually book with a specific business (Task 9), exactly like the existing guest-booking upsert pattern, just now carrying `user_id`. This avoids a `customers` row with no `business_id` context at signup time.

- [ ] **Step 1: Write the failing test for phone validation (the one piece of new logic worth a unit test)**

```ts
// tests/app/customer-signup-actions.test.ts
import { describe, it, expect } from "vitest";
import { validateCustomerSignup } from "@/app/customer/signup/validation";

describe("validateCustomerSignup", () => {
  it("rejects a missing name", () => {
    expect(validateCustomerSignup({ name: "", email: "a@b.com", phone: "555", password: "longenough" }))
      .toEqual({ valid: false, error: "Name is required" });
  });
  it("rejects a short password", () => {
    expect(validateCustomerSignup({ name: "Ada", email: "a@b.com", phone: "555", password: "short" }))
      .toEqual({ valid: false, error: "Password must be at least 8 characters" });
  });
  it("accepts valid input", () => {
    expect(validateCustomerSignup({ name: "Ada", email: "a@b.com", phone: "555", password: "longenough" }))
      .toEqual({ valid: true });
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/app/customer-signup-actions.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement the validator (sibling file, not in the "use server" actions.ts)**

```ts
// src/app/customer/signup/validation.ts
export function validateCustomerSignup(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): { valid: true } | { valid: false; error: string } {
  if (!input.name.trim()) return { valid: false, error: "Name is required" };
  if (input.password.length < 8) return { valid: false, error: "Password must be at least 8 characters" };
  return { valid: true };
}
```

- [ ] **Step 4: Implement the signup action**

```ts
// src/app/customer/signup/actions.ts
"use server";
import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { validateCustomerSignup } from "./validation";

export async function createCustomerAccount(formData: FormData): Promise<void> {
  const input = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
  const validation = validateCustomerSignup(input);
  if (!validation.valid) throw new Error(validation.error);

  const supabase = await createServerClient();
  const { error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: { data: { name: input.name, phone: input.phone } },
  });
  if (error) throw new Error(error.message);

  redirect("/customer/marketplace");
}
```

- [ ] **Step 5: Implement the signup page**

```tsx
// src/app/customer/signup/page.tsx
import { createCustomerAccount } from "./actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

export default function CustomerSignupPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-3xl mb-6">Create your account</h1>
      <Card>
        <form action={createCustomerAccount} className="flex flex-col gap-4">
          <Input name="name" placeholder="Full name" required />
          <Input name="email" type="email" placeholder="Email" required />
          <Input name="phone" placeholder="Phone" />
          <Input name="password" type="password" placeholder="Password" required minLength={8} />
          <Button type="submit">Create account</Button>
        </form>
      </Card>
    </main>
  );
}
```

- [ ] **Step 6: Implement login action + page (mirrors `src/app/login/actions.ts` exactly, redirecting to the customer marketplace instead of `/dashboard`)**

```ts
// src/app/customer/login/actions.ts
"use server";
import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function customerLogin(formData: FormData): Promise<void> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const supabase = await createServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  redirect("/customer/marketplace");
}
```

```tsx
// src/app/customer/login/page.tsx
import { customerLogin } from "./actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

export default function CustomerLoginPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-3xl mb-6">Log in</h1>
      <Card>
        <form action={customerLogin} className="flex flex-col gap-4">
          <Input name="email" type="email" placeholder="Email" required />
          <Input name="password" type="password" placeholder="Password" required />
          <Button type="submit">Log in</Button>
        </form>
      </Card>
    </main>
  );
}
```

- [ ] **Step 7: Run the test to verify it passes, then type-check and build**

Run: `npx vitest run tests/app/customer-signup-actions.test.ts`
Expected: PASS
Run: `npx tsc --noEmit && npm run build`
Expected: clean

- [ ] **Step 8: Commit**

```bash
git add src/app/customer/signup src/app/customer/login tests/app/customer-signup-actions.test.ts
git commit -m "feat: add customer signup and login"
```

---

### Task 4: Customer nav shell

**Files:**
- Create: `src/app/customer/layout.tsx`
- Test: none (thin layout — covered indirectly by later pages' builds)

**Interfaces:**
- Consumes: `getCurrentCustomer()` (Task 2).
- Produces: the shared top nav for every `/customer/**` page except signup/login.

Signup/login must NOT be wrapped by this layout (they're pre-auth), so this layout lives at `src/app/customer/layout.tsx` but the signup/login pages use Next.js route groups to opt out — restructure them into `src/app/customer/(auth)/signup/` and `src/app/customer/(auth)/login/` so the top-level `customer/layout.tsx` only wraps the authenticated routes... **Correction, simpler:** Next.js layouts apply to every nested route including signup/login, and a logged-out visitor hitting `/customer/signup` would fail `getCurrentCustomer()`'s implicit expectation. Keep it simple: this layout does NOT redirect on missing customer (unlike the business dashboard layout) — it just renders the nav with either the customer's name or "Log in" depending on whether one is resolved, so it works fine on signup/login too without a route group split.

- [ ] **Step 1: Implement**

```tsx
// src/app/customer/layout.tsx
import Link from "next/link";
import { getCurrentCustomer } from "@/lib/current-customer";

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  const customer = await getCurrentCustomer();

  return (
    <div className="min-h-screen">
      <nav className="flex items-center justify-between border-b border-border px-6 py-4">
        <Link href="/customer/marketplace" className="font-display text-lg">
          Aptly
        </Link>
        <div className="flex items-center gap-6 text-sm">
          <Link href="/customer/marketplace" className="hover:underline">Marketplace</Link>
          <Link href="/customer/bookings" className="hover:underline">My Bookings</Link>
          <Link href="/customer/account" className="hover:underline">Account</Link>
          {customer ? (
            <span className="text-muted">{customer.name}</span>
          ) : (
            <Link href="/customer/login" className="hover:underline">Log in</Link>
          )}
        </div>
      </nav>
      <main>{children}</main>
    </div>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit`
Expected: clean (no page consumes this yet, but it must compile standalone).

- [ ] **Step 3: Commit**

```bash
git add src/app/customer/layout.tsx
git commit -m "feat: add customer nav shell"
```

---

### Task 5: Marketplace browse page

**Files:**
- Create: `src/app/customer/marketplace/page.tsx`
- Test: `tests/lib/marketplace-filter.test.ts`

**Interfaces:**
- Consumes: `createAdminClient()` (existing — marketplace browsing is public-data reading across all businesses, same pattern as the old `/b/[businessSlug]` page used the admin client for a single business), `IndustryTemplate`, `Business`, `Service` types.
- Produces: `filterBusinesses(businesses, query, industryFilter): Business[]` — pure, tested directly; consumed only by this page.

- [ ] **Step 1: Write the failing test**

```ts
// tests/lib/marketplace-filter.test.ts
import { describe, it, expect } from "vitest";
import { filterBusinesses } from "@/app/customer/marketplace/filter";
import type { Business } from "@/lib/types/database";

function makeBusiness(overrides: Partial<Business>): Business {
  return {
    id: "b1", slug: "b1", name: "Joe's Barbershop", industry_template: "barber",
    logo_url: null, timezone: "UTC", opening_hours: {}, booking_policy: null,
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
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/lib/marketplace-filter.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement the filter**

```ts
// src/app/customer/marketplace/filter.ts
import type { Business, IndustryTemplate } from "@/lib/types/database";

export function filterBusinesses(
  businesses: Business[],
  query: string,
  industryFilter: IndustryTemplate | "all"
): Business[] {
  return businesses.filter((b) => {
    const matchesIndustry = industryFilter === "all" || b.industry_template === industryFilter;
    const matchesQuery = query.trim() === "" || b.name.toLowerCase().includes(query.trim().toLowerCase());
    return matchesIndustry && matchesQuery;
  });
}
```

- [ ] **Step 4: Build the page (server component; search/filter via URL search params so it works without client JS)**

```tsx
// src/app/customer/marketplace/page.tsx
import { createAdminClient } from "@/lib/supabase/admin";
import { getIndustryTemplate } from "@/lib/industry-templates";
import { filterBusinesses } from "./filter";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Link from "next/link";
import type { Business, IndustryTemplate, Service } from "@/lib/types/database";

const TEMPLATES: Array<{ value: IndustryTemplate | "all"; label: string }> = [
  { value: "all", label: "All types" },
  { value: "barber", label: "Barber / Salon" },
  { value: "clinic", label: "Clinic" },
  { value: "photographer", label: "Photographer" },
  { value: "consultant", label: "Consultant" },
];

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  const { q = "", type = "all" } = await searchParams;
  const supabase = createAdminClient();
  const { data: businesses } = await supabase.from("businesses").select("*");
  const { data: services } = await supabase.from("services").select("*");

  const servicesByBusiness = new Map<string, Service[]>();
  for (const s of (services as Service[] | null) ?? []) {
    servicesByBusiness.set(s.business_id, [...(servicesByBusiness.get(s.business_id) ?? []), s]);
  }

  const filtered = filterBusinesses(
    (businesses as Business[] | null) ?? [],
    q,
    type as IndustryTemplate | "all"
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-display text-4xl mb-2">Find a business</h1>
      <p className="text-muted mb-8">Browse every business on Aptly and book a time.</p>

      <form className="flex flex-wrap gap-3 mb-8">
        <Input name="q" defaultValue={q} placeholder="Search by name" className="max-w-xs" />
        <select name="type" defaultValue={type} className="rounded border border-border px-3 py-2 text-sm">
          {TEMPLATES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
        <Button type="submit" variant="secondary">Filter</Button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filtered.map((b) => {
          const businessServices = servicesByBusiness.get(b.id) ?? [];
          const template = getIndustryTemplate(b.industry_template);
          return (
            <Card key={b.id} className="flex flex-col gap-2">
              <div className="font-medium text-lg">{b.name}</div>
              <div className="text-sm text-muted">{template.label}</div>
              <div className="text-sm text-muted">{businessServices.length} services available</div>
              <Link href={`/customer/shops/${b.slug}`}>
                <Button className="mt-2">View shop</Button>
              </Link>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run tests/lib/marketplace-filter.test.ts`
Expected: PASS

- [ ] **Step 6: Type-check and build**

Run: `npx tsc --noEmit && npm run build`
Expected: clean

- [ ] **Step 7: Commit**

```bash
git add src/app/customer/marketplace tests/lib/marketplace-filter.test.ts
git commit -m "feat: add customer marketplace browse page"
```

---

### Task 6: Shop page (customer view of a single business)

**Files:**
- Create: `src/app/customer/shops/[businessSlug]/page.tsx`
- Test: none (thin server component; the data-shaping logic it uses is already tested via Task 5's patterns — no new pure logic here)

**Interfaces:**
- Consumes: `createAdminClient()`, `Business`, `Service` types.
- Produces: nothing new — links to Task 7's booking wizard route.

- [ ] **Step 1: Implement**

```tsx
// src/app/customer/shops/[businessSlug]/page.tsx
import { createAdminClient } from "@/lib/supabase/admin";
import { getIndustryTemplate } from "@/lib/industry-templates";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Service } from "@/lib/types/database";

export default async function ShopPage({ params }: { params: Promise<{ businessSlug: string }> }) {
  const { businessSlug } = await params;
  const supabase = createAdminClient();
  const { data: business } = await supabase.from("businesses").select("*").eq("slug", businessSlug).maybeSingle();
  if (!business) notFound();
  const { data: services } = await supabase.from("services").select("*").eq("business_id", business.id);
  const template = getIndustryTemplate(business.industry_template);

  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="font-display text-4xl mb-2">{business.name}</h1>
      <p className="text-muted mb-4">Choose a {template.bookingNoun.toLowerCase()} to get started</p>
      {business.cancellation_policy && (
        <p className="text-sm text-muted border border-border rounded p-3 mb-8">
          {business.cancellation_policy}
        </p>
      )}
      <div className="flex flex-col gap-3">
        {(services as Service[] | null)?.map((s) => (
          <Card key={s.id} className="flex justify-between items-center">
            <div>
              <div className="font-medium">{s.name}</div>
              <div className="text-sm text-muted">{s.duration_minutes} min · ${(s.price_cents / 100).toFixed(2)}</div>
            </div>
            <Link href={`/customer/shops/${businessSlug}/book?serviceId=${s.id}`}>
              <Button>Book</Button>
            </Link>
          </Card>
        ))}
      </div>
    </main>
  );
}
```

- [ ] **Step 2: Type-check and build**

Run: `npx tsc --noEmit && npm run build`
Expected: clean

- [ ] **Step 3: Commit**

```bash
git add "src/app/customer/shops/[businessSlug]/page.tsx"
git commit -m "feat: add customer-facing shop page"
```

---

### Task 7: Staff-selection-aware booking wizard (UI only — API changes are Task 9)

**Files:**
- Create: `src/components/customer/BookingWizard.tsx`
- Create: `src/app/customer/shops/[businessSlug]/book/page.tsx`
- Test: `tests/components/customer-booking-wizard.test.tsx`

**Interfaces:**
- Consumes: `GET /api/availability` (existing, already accepts an optional `staffId`), `POST /api/bookings` (Task 9 will change its payload shape — this task's wizard already sends the new shape: `staffId` required, no more auto-assign).
- Produces: `pickBookableStaff(allStaff, serviceId, serviceStaffLinks): Staff[]` — pure, tested directly; filters a business's staff down to those who can perform the chosen service.

- [ ] **Step 1: Write the failing test for the pure filter**

```tsx
// tests/components/customer-booking-wizard.test.tsx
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
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/components/customer-booking-wizard.test.tsx`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement the wizard**

```tsx
// src/components/customer/BookingWizard.tsx
"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import type { Staff, ServiceStaff } from "@/lib/types/database";

export function pickBookableStaff(
  allStaff: Staff[],
  serviceId: string,
  serviceStaffLinks: ServiceStaff[]
): Staff[] {
  const linksForService = serviceStaffLinks.filter((l) => l.service_id === serviceId);
  if (linksForService.length === 0) return allStaff;
  const allowedIds = new Set(linksForService.map((l) => l.staff_id));
  return allStaff.filter((s) => allowedIds.has(s.id));
}

interface Slot {
  time: string;
  availableStaffIds: string[];
}

export function BookingWizard({
  businessSlug,
  serviceId,
  bookableStaff,
  cancellationPolicy,
  prefill,
}: {
  businessSlug: string;
  serviceId: string;
  bookableStaff: Staff[];
  cancellationPolicy: string | null;
  prefill?: { name: string; email: string; phone: string };
}) {
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(
    bookableStaff.length === 1 ? bookableStaff[0].id : null
  );
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [step, setStep] = useState<"staff" | "time" | "details" | "confirmed">(
    selectedStaffId ? "time" : "staff"
  );
  const [confirmation, setConfirmation] = useState<{ bookingId: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedStaffId) return;
    fetch(`/api/availability?businessSlug=${businessSlug}&serviceId=${serviceId}&staffId=${selectedStaffId}&date=${date}`)
      .then((r) => r.json())
      .then((data) => setSlots(data.slots ?? []));
  }, [businessSlug, serviceId, selectedStaffId, date]);

  async function submit(formData: FormData) {
    setError(null);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        businessSlug,
        serviceId,
        staffId: selectedStaffId,
        date,
        time: selectedTime,
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setConfirmation({ bookingId: data.bookingId });
      setStep("confirmed");
    } else {
      setError(data.error ?? "Could not create booking");
    }
  }

  if (step === "confirmed" && confirmation) {
    return (
      <main className="mx-auto max-w-md px-4 py-16">
        <h1 className="font-display text-2xl mb-2">You&apos;re booked</h1>
        <p className="text-muted">Check your email for confirmation details.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      {step === "staff" && (
        <>
          <h1 className="font-display text-2xl mb-6">Choose who you&apos;d like to see</h1>
          <div className="flex flex-col gap-2">
            {bookableStaff.map((s) => (
              <Card
                key={s.id}
                className="flex items-center gap-3 cursor-pointer hover:bg-surface"
                onClick={() => {
                  setSelectedStaffId(s.id);
                  setStep("time");
                }}
              >
                <div className="font-medium">{s.name}</div>
                {s.role && <div className="text-sm text-muted">{s.role}</div>}
              </Card>
            ))}
          </div>
        </>
      )}

      {step !== "staff" && (
        <>
          <h1 className="font-display text-2xl mb-6">Pick a time</h1>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mb-4" />
          <div className="grid grid-cols-3 gap-2 mb-6">
            {slots.map((s) => (
              <Button
                key={s.time}
                variant={selectedTime === s.time ? "primary" : "secondary"}
                onClick={() => {
                  setSelectedTime(s.time);
                  setStep("details");
                }}
              >
                {s.time}
              </Button>
            ))}
          </div>
          {step === "details" && (
            <Card className="flex flex-col gap-3">
              {cancellationPolicy && <p className="text-sm text-muted">{cancellationPolicy}</p>}
              {error && <p className="text-sm text-danger">{error}</p>}
              <form action={submit} className="flex flex-col gap-3">
                <Input name="name" placeholder="Your name" defaultValue={prefill?.name} required />
                <Input name="email" type="email" placeholder="Email" defaultValue={prefill?.email} required />
                <Input name="phone" placeholder="Phone" defaultValue={prefill?.phone} />
                <Button type="submit">Confirm booking</Button>
              </form>
            </Card>
          )}
        </>
      )}
    </main>
  );
}
```

- [ ] **Step 4: Build the page that fetches staff/service data and renders the wizard**

```tsx
// src/app/customer/shops/[businessSlug]/book/page.tsx
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentCustomer } from "@/lib/current-customer";
import { BookingWizard, pickBookableStaff } from "@/components/customer/BookingWizard";
import { notFound } from "next/navigation";
import type { Staff, ServiceStaff } from "@/lib/types/database";

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ businessSlug: string }>;
  searchParams: Promise<{ serviceId: string }>;
}) {
  const { businessSlug } = await params;
  const { serviceId } = await searchParams;
  const supabase = createAdminClient();

  const { data: business } = await supabase.from("businesses").select("*").eq("slug", businessSlug).maybeSingle();
  if (!business) notFound();

  const { data: staff } = await supabase.from("staff").select("*").eq("business_id", business.id);
  const { data: links } = await supabase.from("service_staff").select("*").eq("service_id", serviceId);
  const bookableStaff = pickBookableStaff(
    (staff as Staff[] | null) ?? [],
    serviceId,
    (links as ServiceStaff[] | null) ?? []
  );

  const customer = await getCurrentCustomer();

  return (
    <BookingWizard
      businessSlug={businessSlug}
      serviceId={serviceId}
      bookableStaff={bookableStaff}
      cancellationPolicy={business.cancellation_policy}
      prefill={customer ? { name: customer.name, email: customer.email, phone: customer.phone ?? "" } : undefined}
    />
  );
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run tests/components/customer-booking-wizard.test.tsx`
Expected: PASS

- [ ] **Step 6: Type-check and build**

Run: `npx tsc --noEmit && npm run build`
Expected: clean — `/api/bookings` still accepts the old payload shape until Task 9, so submitting won't yet enforce `staffId`, but the wizard already sends it.

- [ ] **Step 7: Commit**

```bash
git add src/components/customer/BookingWizard.tsx "src/app/customer/shops/[businessSlug]/book/page.tsx" tests/components/customer-booking-wizard.test.tsx
git commit -m "feat: add staff-selection booking wizard"
```

---

### Task 8: Delete the old guest-checkout routes

**Files:**
- Delete: `src/app/b/[businessSlug]/page.tsx`, `src/app/b/[businessSlug]/book/page.tsx`, `src/app/b/[businessSlug]/booking/[bookingId]/page.tsx`
- Delete: `src/components/booking/BookingWizard.tsx`, `src/components/booking/CancelBookingButton.tsx`
- Delete: `tests/app/availability-route.test.ts`'s references are unaffected (it tests the API route, not these pages) — no change there.
- Test: none (deletion task)

**Interfaces:**
- Nothing depends on these files after Task 7 (the new customer wizard replaces `src/components/booking/BookingWizard.tsx`) and Task 12 (My Bookings replaces the old single-booking manage page).

- [ ] **Step 1: Delete the files**

```bash
git rm -r "src/app/b"
git rm src/components/booking/BookingWizard.tsx src/components/booking/CancelBookingButton.tsx
```

- [ ] **Step 2: Verify nothing else imports them**

Run: `grep -rn "components/booking/BookingWizard\|components/booking/CancelBookingButton\|app/b/" src tests`
Expected: no matches.

- [ ] **Step 3: Type-check and build**

Run: `npx tsc --noEmit && npm run build`
Expected: clean.

- [ ] **Step 4: Commit**

```bash
git commit -m "chore: remove guest-checkout routes, superseded by /customer"
```

---

### Task 9: `POST /api/bookings` — require customer auth, explicit staffId

**Files:**
- Modify: `src/app/api/bookings/route.ts`
- Test: `tests/lib/availability.race.test.ts` (already `describe.skip`'d — update its payload shape to match, still skipped)

**Interfaces:**
- Consumes: `createServerClient()` (new import, for the auth check), `createAdminClient()` (existing, for the actual writes — same "check identity with the session client, do the work with the admin client" pattern the dashboard uses).
- Produces: unchanged `{ bookingId }` / error shape; payload now requires `staffId` and no longer accepts an implicit auto-assign.

- [ ] **Step 1: Modify the route**

```ts
// src/app/api/bookings/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAvailableSlots } from "@/lib/availability";
import { sendBookingConfirmationEmail } from "@/lib/notifications/email";
import { sendTelegramMessage } from "@/lib/notifications/telegram";
import type { Staff, Booking, Service, Business, Customer } from "@/lib/types/database";

export async function POST(req: NextRequest) {
  const sessionClient = await createServerClient();
  const { data: userData } = await sessionClient.auth.getUser();
  if (!userData.user) {
    return NextResponse.json({ error: "You must be logged in to book" }, { status: 401 });
  }

  const body = await req.json();
  const { businessSlug, serviceId, staffId, date, time, name, email, phone } = body;
  if (!staffId) {
    return NextResponse.json({ error: "A staff member must be selected" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data: business } = await supabase.from("businesses").select("*").eq("slug", businessSlug).single();
  if (!business) return NextResponse.json({ error: "Business not found" }, { status: 404 });
  const { data: service } = await supabase.from("services").select("*").eq("id", serviceId).single();
  if (!service) return NextResponse.json({ error: "Service not found" }, { status: 404 });
  const svc = service as Service;

  const { data: staffRow } = await supabase.from("staff").select("*").eq("id", staffId).single();
  if (!staffRow) return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
  const chosenStaff = staffRow as Staff;

  const { data: bookings } = await supabase
    .from("bookings")
    .select("*")
    .eq("staff_id", staffId)
    .gte("start_at", `${date}T00:00:00Z`)
    .lt("start_at", `${date}T23:59:59Z`)
    .neq("status", "cancelled");

  const slots = getAvailableSlots({
    date,
    durationMinutes: svc.duration_minutes,
    bufferMinutes: svc.buffer_minutes,
    staff: [chosenStaff],
    bookings: (bookings as Booking[]) ?? [],
    timezone: "UTC",
    now: new Date(),
  });

  const chosenSlot = slots.find((s) => s.time === time);
  if (!chosenSlot) {
    return NextResponse.json({ error: "This time is no longer available" }, { status: 409 });
  }

  const { data: customer } = await supabase
    .from("customers")
    .upsert(
      { business_id: business.id, name, email, phone, user_id: userData.user.id },
      { onConflict: "business_id,email" }
    )
    .select()
    .single();
  if (!customer) return NextResponse.json({ error: "Could not save customer" }, { status: 500 });

  const startAt = `${date}T${time}:00Z`;
  const endAt = new Date(new Date(startAt).getTime() + svc.duration_minutes * 60000).toISOString();

  const { data: booking, error } = await supabase
    .from("bookings")
    .insert({
      business_id: business.id,
      service_id: serviceId,
      staff_id: staffId,
      customer_id: customer.id,
      start_at: startAt,
      end_at: endAt,
      status: svc.deposit_cents > 0 ? "pending" : "confirmed",
    })
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json({ error: "This time was just booked" }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await sendBookingConfirmationEmail(
    booking as Booking,
    business as Business,
    svc,
    customer as Customer
  );

  if (chosenStaff.telegram_chat_id) {
    await sendTelegramMessage(
      chosenStaff.telegram_chat_id,
      `New booking: ${svc.name} with ${name} on ${date} at ${time}`
    );
  }

  return NextResponse.json({ bookingId: booking.id }, { status: 201 });
}
```

- [ ] **Step 2: Update the skipped race test's payload to match (still skipped — no live server here)**

In `tests/lib/availability.race.test.ts`, add `staffId: process.env.TEST_STAFF_ID,` to the `payload` object, alongside the existing `serviceId`.

- [ ] **Step 3: Type-check and build**

Run: `npx tsc --noEmit && npm run build`
Expected: clean.

- [ ] **Step 4: Commit**

```bash
git add src/app/api/bookings/route.ts tests/lib/availability.race.test.ts
git commit -m "feat: require customer auth and explicit staff selection for bookings"
```

---

### Task 10: `PATCH /api/bookings/[id]` — authorization

**Files:**
- Modify: `src/app/api/bookings/[id]/route.ts`
- Create: `tests/app/booking-authz.test.ts`
- Delete: `tests/app/booking-cancel-route.test.ts` (superseded — it asserted the old no-auth-check behavior)

**Interfaces:**
- Consumes: `createServerClient()` (new — identity check), `createAdminClient()` (existing — the actual update, after authorization passes), `getCurrentBusiness()`.
- Produces: unchanged response shape; now returns `401`/`403` for unauthorized callers instead of always succeeding.

- [ ] **Step 1: Write the failing tests**

```ts
// tests/app/booking-authz.test.ts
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
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/app/booking-authz.test.ts`
Expected: FAIL — current route has no authorization branch, so the 401 case fails (returns 200 today).

- [ ] **Step 3: Delete the superseded test**

```bash
git rm tests/app/booking-cancel-route.test.ts
```

- [ ] **Step 4: Implement the authorization check**

```ts
// src/app/api/bookings/[id]/route.ts
import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentBusiness } from "@/lib/current-business";
import type { BookingStatus, PaymentStatus } from "@/lib/types/database";

async function authorizeCaller(bookingId: string) {
  const sessionClient = await createServerClient();
  const { data: userData } = await sessionClient.auth.getUser();
  if (!userData.user) return { ok: false as const, status: 401 as const };

  const admin = createAdminClient();
  const { data: booking } = await admin.from("bookings").select("*").eq("id", bookingId).maybeSingle();
  if (!booking) return { ok: false as const, status: 404 as const };

  const business = await getCurrentBusiness();
  if (business && business.id === booking.business_id) {
    return { ok: true as const, role: "business" as const, booking };
  }

  const { data: customer } = await admin
    .from("customers")
    .select("*")
    .eq("id", booking.customer_id)
    .maybeSingle();
  if (customer && customer.user_id === userData.user.id) {
    return { ok: true as const, role: "customer" as const, booking };
  }

  return { ok: false as const, status: 403 as const };
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();

  const auth = await authorizeCaller(id);
  if (!auth.ok) return NextResponse.json({ error: "Not authorized" }, { status: auth.status });

  const supabase = createAdminClient();

  if (body.action === "cancel") {
    const { data, error } = await supabase
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", id)
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
  }

  if (body.action === "set_payment_status") {
    if (auth.role !== "business") {
      return NextResponse.json({ error: "Only the business can update payment status" }, { status: 403 });
    }
    const updates: { payment_status: PaymentStatus; status?: BookingStatus } = {
      payment_status: body.payment_status,
    };
    if (body.payment_status === "deposit_paid" || body.payment_status === "paid") {
      const { data: current } = await supabase.from("bookings").select("status").eq("id", id).single();
      if (current?.status === "pending") updates.status = "confirmed";
    }
    const { data, error } = await supabase.from("bookings").update(updates).eq("id", id).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run tests/app/booking-authz.test.ts`
Expected: PASS

- [ ] **Step 6: Type-check and build**

Run: `npx tsc --noEmit && npm run build`
Expected: clean.

- [ ] **Step 7: Commit**

```bash
git add src/app/api/bookings/[id]/route.ts tests/app/booking-authz.test.ts
git commit -m "fix: authorize booking cancel/payment-status callers"
```

---

### Task 11: ICS calendar file generation

**Files:**
- Create: `src/lib/ics.ts`
- Test: `tests/lib/ics.test.ts`

**Interfaces:**
- Consumes: `Booking`, `Business`, `Service` types.
- Produces: `generateBookingIcs(booking, business, service): string` — pure, consumed by Task 12's My Bookings download action.

- [ ] **Step 1: Write the failing test**

```ts
// tests/lib/ics.test.ts
import { describe, it, expect } from "vitest";
import { generateBookingIcs } from "@/lib/ics";

describe("generateBookingIcs", () => {
  it("includes the event summary, start, and end in ICS format", () => {
    const ics = generateBookingIcs(
      { id: "b1", start_at: "2026-09-21T14:00:00.000Z", end_at: "2026-09-21T14:30:00.000Z" } as any,
      { name: "Joe's Barbershop" } as any,
      { name: "Haircut" } as any
    );
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("SUMMARY:Haircut at Joe's Barbershop");
    expect(ics).toContain("DTSTART:20260921T140000Z");
    expect(ics).toContain("DTEND:20260921T143000Z");
    expect(ics).toContain("END:VCALENDAR");
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/lib/ics.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement**

```ts
// src/lib/ics.ts
import type { Booking, Business, Service } from "@/lib/types/database";

function toIcsDate(iso: string): string {
  return iso.replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export function generateBookingIcs(booking: Booking, business: Business, service: Service): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Aptly//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${booking.id}@aptly`,
    `DTSTART:${toIcsDate(booking.start_at)}`,
    `DTEND:${toIcsDate(booking.end_at)}`,
    `SUMMARY:${service.name} at ${business.name}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
```

- [ ] **Step 4: Run it to verify it passes**

Run: `npx vitest run tests/lib/ics.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/ics.ts tests/lib/ics.test.ts
git commit -m "feat: add ICS calendar file generation"
```

---

### Task 12: My Bookings page (upcoming/past/cancelled, cancel, book again, .ics)

**Files:**
- Create: `src/app/customer/bookings/page.tsx`
- Create: `src/app/customer/bookings/actions.ts`
- Test: `tests/lib/booking-tabs.test.ts`

**Interfaces:**
- Consumes: `getCurrentCustomer()` (Task 2), `generateBookingIcs()` (Task 11).
- Produces: `splitBookingsByTab(bookings, now): { upcoming: Booking[]; past: Booking[]; cancelled: Booking[] }` — pure, tested directly.

- [ ] **Step 1: Write the failing test**

```ts
// tests/lib/booking-tabs.test.ts
import { describe, it, expect } from "vitest";
import { splitBookingsByTab } from "@/app/customer/bookings/tabs";
import type { Booking } from "@/lib/types/database";

function makeBooking(overrides: Partial<Booking>): Booking {
  return {
    id: "x", business_id: "b1", service_id: "s1", staff_id: "st1", customer_id: "c1",
    start_at: "2026-01-01T10:00:00Z", end_at: "2026-01-01T10:30:00Z",
    status: "confirmed", payment_status: "paid", notes: null, created_at: "2026-01-01",
    ...overrides,
  };
}

describe("splitBookingsByTab", () => {
  const now = new Date("2026-06-01T00:00:00Z");

  it("puts future, non-cancelled bookings in upcoming", () => {
    const b = makeBooking({ start_at: "2026-07-01T10:00:00Z" });
    expect(splitBookingsByTab([b], now).upcoming).toEqual([b]);
  });

  it("puts past bookings in past", () => {
    const b = makeBooking({ start_at: "2026-01-01T10:00:00Z" });
    expect(splitBookingsByTab([b], now).past).toEqual([b]);
  });

  it("puts cancelled bookings in cancelled regardless of date", () => {
    const b = makeBooking({ start_at: "2026-07-01T10:00:00Z", status: "cancelled" });
    expect(splitBookingsByTab([b], now).cancelled).toEqual([b]);
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/lib/booking-tabs.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement the pure splitter**

```ts
// src/app/customer/bookings/tabs.ts
import type { Booking } from "@/lib/types/database";

export function splitBookingsByTab(
  bookings: Booking[],
  now: Date
): { upcoming: Booking[]; past: Booking[]; cancelled: Booking[] } {
  const upcoming: Booking[] = [];
  const past: Booking[] = [];
  const cancelled: Booking[] = [];

  for (const b of bookings) {
    if (b.status === "cancelled") {
      cancelled.push(b);
    } else if (new Date(b.start_at) >= now) {
      upcoming.push(b);
    } else {
      past.push(b);
    }
  }

  return { upcoming, past, cancelled };
}
```

- [ ] **Step 4: Implement the cancel action (thin wrapper calling the existing PATCH route's logic directly via the admin client, matching the authorization now enforced there — reusing the route by fetching it would require an HTTP round-trip from a server action, so this calls the same admin-client update directly after the same ownership check)**

```ts
// src/app/customer/bookings/actions.ts
"use server";
import { createServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

export async function cancelMyBooking(bookingId: string): Promise<void> {
  const sessionClient = await createServerClient();
  const { data: userData } = await sessionClient.auth.getUser();
  if (!userData.user) throw new Error("Not authenticated");

  const admin = createAdminClient();
  const { data: booking } = await admin.from("bookings").select("*").eq("id", bookingId).maybeSingle();
  if (!booking) throw new Error("Booking not found");

  const { data: customer } = await admin
    .from("customers")
    .select("*")
    .eq("id", booking.customer_id)
    .maybeSingle();
  if (!customer || customer.user_id !== userData.user.id) {
    throw new Error("Not authorized to cancel this booking");
  }

  await admin.from("bookings").update({ status: "cancelled" }).eq("id", bookingId);
  revalidatePath("/customer/bookings");
}
```

- [ ] **Step 5: Build the page**

```tsx
// src/app/customer/bookings/page.tsx
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentCustomer } from "@/lib/current-customer";
import { splitBookingsByTab } from "./tabs";
import { cancelMyBooking } from "./actions";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import type { Booking, Business, Service } from "@/lib/types/database";

export default async function MyBookingsPage() {
  const customer = await getCurrentCustomer();
  const supabase = await createServerClient();

  const { data: myCustomerRows } = await supabase
    .from("customers")
    .select("id, business_id")
    .eq("user_id", customer?.id ? undefined : undefined);
  // Note: RLS scopes this to the caller's own rows via customers.user_id = auth.uid(),
  // so no explicit .eq("user_id", ...) filter is needed or even meaningful here since
  // getCurrentCustomer() already established the session; the query below relies on
  // the "customers read own rows" policy from Task 1.
  const customerIds = (myCustomerRows ?? []).map((c) => c.id);

  const { data: bookings } = await supabase
    .from("bookings")
    .select("*")
    .in("customer_id", customerIds.length ? customerIds : ["00000000-0000-0000-0000-000000000000"])
    .order("start_at", { ascending: false });

  const { data: businesses } = await supabase.from("businesses").select("*");
  const { data: services } = await supabase.from("services").select("*");
  const businessById = new Map(((businesses as Business[] | null) ?? []).map((b) => [b.id, b]));
  const serviceById = new Map(((services as Service[] | null) ?? []).map((s) => [s.id, s]));

  const { upcoming, past, cancelled } = splitBookingsByTab((bookings as Booking[] | null) ?? [], new Date());

  function BookingRow({ b }: { b: Booking }) {
    const business = businessById.get(b.business_id);
    const service = serviceById.get(b.service_id);
    return (
      <Card key={b.id} className="flex flex-col gap-2">
        <div className="flex justify-between items-start">
          <div>
            <div className="text-xs text-muted uppercase">{business?.name}</div>
            <div className="font-medium">{service?.name}</div>
          </div>
          <Badge status={b.status}>{b.status}</Badge>
        </div>
        <div className="text-sm text-muted">{new Date(b.start_at).toLocaleString()}</div>
        <div className="flex gap-2">
          {b.status !== "cancelled" && new Date(b.start_at) >= new Date() && (
            <form action={cancelMyBooking.bind(null, b.id)}>
              <Button variant="secondary" type="submit">Cancel</Button>
            </form>
          )}
          {business && service && (
            <Link href={`/customer/shops/${business.slug}/book?serviceId=${service.id}`}>
              <Button variant="ghost">Book again</Button>
            </Link>
          )}
        </div>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 flex flex-col gap-8">
      <h1 className="font-display text-3xl">My Bookings</h1>
      <section>
        <h2 className="font-medium mb-3">Upcoming ({upcoming.length})</h2>
        <div className="flex flex-col gap-3">{upcoming.map((b) => <BookingRow key={b.id} b={b} />)}</div>
      </section>
      <section>
        <h2 className="font-medium mb-3">Past ({past.length})</h2>
        <div className="flex flex-col gap-3">{past.map((b) => <BookingRow key={b.id} b={b} />)}</div>
      </section>
      <section>
        <h2 className="font-medium mb-3">Cancelled ({cancelled.length})</h2>
        <div className="flex flex-col gap-3">{cancelled.map((b) => <BookingRow key={b.id} b={b} />)}</div>
      </section>
    </div>
  );
}
```

- [ ] **Step 6: Run the test to verify it passes**

Run: `npx vitest run tests/lib/booking-tabs.test.ts`
Expected: PASS

- [ ] **Step 7: Type-check and build**

Run: `npx tsc --noEmit && npm run build`
Expected: clean.

- [ ] **Step 8: Commit**

```bash
git add src/app/customer/bookings tests/lib/booking-tabs.test.ts
git commit -m "feat: add My Bookings page with cancel and book again"
```

---

### Task 13: Customer account settings

**Files:**
- Create: `src/app/customer/account/page.tsx`
- Create: `src/app/customer/account/actions.ts`
- Test: none (thin CRUD mirroring the existing services/staff update pattern; no new pure logic)

**Interfaces:**
- Consumes: `getCurrentCustomer()`.
- Produces: `updateCustomerAccount(formData): Promise<void>` — updates every `customers` row owned by this `user_id` (a customer may have several, one per business), since name/phone should stay consistent across them.

- [ ] **Step 1: Implement the action**

```ts
// src/app/customer/account/actions.ts
"use server";
import { createServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateCustomerAccount(formData: FormData): Promise<void> {
  const supabase = await createServerClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) throw new Error("Not authenticated");

  const name = String(formData.get("name") ?? "");
  const phone = String(formData.get("phone") ?? "");

  await supabase.from("customers").update({ name, phone }).eq("user_id", userData.user.id);
  revalidatePath("/customer/account");
}
```

- [ ] **Step 2: Implement the page**

```tsx
// src/app/customer/account/page.tsx
import { getCurrentCustomer } from "@/lib/current-customer";
import { updateCustomerAccount } from "./actions";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default async function AccountSettingsPage() {
  const customer = await getCurrentCustomer();

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="font-display text-2xl mb-6">Account settings</h1>
      <Card>
        <form action={updateCustomerAccount} className="flex flex-col gap-3">
          <Input name="name" placeholder="Full name" defaultValue={customer?.name} required />
          <Input name="phone" placeholder="Phone" defaultValue={customer?.phone ?? ""} />
          <Input value={customer?.email ?? ""} disabled />
          <Button type="submit">Save changes</Button>
        </form>
      </Card>
    </div>
  );
}
```

- [ ] **Step 3: Type-check and build**

Run: `npx tsc --noEmit && npm run build`
Expected: clean.

- [ ] **Step 4: Commit**

```bash
git add src/app/customer/account
git commit -m "feat: add customer account settings page"
```

---

### Task 14: Staff list page restyle + weekly-hours pure helper

**Files:**
- Modify: `src/app/dashboard/staff/page.tsx`
- Create: `src/lib/working-hours.ts`
- Test: `tests/lib/working-hours.test.ts`

**Interfaces:**
- Produces: `summarizeWeeklyHours(workingHours): string` (e.g. `"Mon–Fri 9:00–17:00"`, or `"No hours set"` when empty) — pure, used by both the staff list card (this task) and the staff detail editor (Task 15).

- [ ] **Step 1: Write the failing test**

```ts
// tests/lib/working-hours.test.ts
import { describe, it, expect } from "vitest";
import { summarizeWeeklyHours } from "@/lib/working-hours";

describe("summarizeWeeklyHours", () => {
  it("summarizes a contiguous Mon-Fri identical schedule", () => {
    const hours = {
      monday: { start: "09:00", end: "17:00" },
      tuesday: { start: "09:00", end: "17:00" },
      wednesday: { start: "09:00", end: "17:00" },
      thursday: { start: "09:00", end: "17:00" },
      friday: { start: "09:00", end: "17:00" },
    };
    expect(summarizeWeeklyHours(hours)).toBe("Mon–Fri 09:00–17:00");
  });

  it("returns a placeholder for no hours set", () => {
    expect(summarizeWeeklyHours({})).toBe("No hours set");
  });

  it("lists individual days when the schedule isn't a single contiguous block", () => {
    const hours = {
      monday: { start: "09:00", end: "17:00" },
      wednesday: { start: "10:00", end: "14:00" },
    };
    expect(summarizeWeeklyHours(hours)).toBe("Mon 09:00–17:00, Wed 10:00–14:00");
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/lib/working-hours.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement**

```ts
// src/lib/working-hours.ts
const DAY_ORDER = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
const DAY_LABEL: Record<string, string> = {
  monday: "Mon", tuesday: "Tue", wednesday: "Wed", thursday: "Thu",
  friday: "Fri", saturday: "Sat", sunday: "Sun",
};

export function summarizeWeeklyHours(
  workingHours: Record<string, { start: string; end: string } | null>
): string {
  const entries = DAY_ORDER
    .map((day) => ({ day, hours: workingHours[day] }))
    .filter((e): e is { day: string; hours: { start: string; end: string } } => Boolean(e.hours));

  if (entries.length === 0) return "No hours set";

  const isContiguousIdentical =
    entries.length >= 2 &&
    entries.every((e, i) => e.hours.start === entries[0].hours.start && e.hours.end === entries[0].hours.end) &&
    DAY_ORDER.slice(DAY_ORDER.indexOf(entries[0].day as typeof DAY_ORDER[number]), DAY_ORDER.indexOf(entries[0].day as typeof DAY_ORDER[number]) + entries.length)
      .every((d, i) => d === entries[i].day);

  if (isContiguousIdentical) {
    const first = entries[0];
    const last = entries[entries.length - 1];
    return `${DAY_LABEL[first.day]}–${DAY_LABEL[last.day]} ${first.hours.start}–${first.hours.end}`;
  }

  return entries.map((e) => `${DAY_LABEL[e.day]} ${e.hours.start}–${e.hours.end}`).join(", ");
}
```

- [ ] **Step 4: Run it to verify it passes**

Run: `npx vitest run tests/lib/working-hours.test.ts`
Expected: PASS

- [ ] **Step 5: Restyle the staff list page to link to the (Task 15) detail page instead of inlining Telegram status**

```tsx
// src/app/dashboard/staff/page.tsx
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { createStaff } from "./actions";
import { summarizeWeeklyHours } from "@/lib/working-hours";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import Link from "next/link";
import type { Staff } from "@/lib/types/database";

export default async function StaffPage() {
  const business = await getCurrentBusiness();
  const supabase = await createServerClient();
  const { data: staff } = await supabase
    .from("staff")
    .select("*")
    .eq("business_id", business!.id);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl">Staff</h1>
      <div className="grid grid-cols-2 gap-4">
        {(staff as Staff[] | null)?.map((s) => (
          <Link key={s.id} href={`/dashboard/staff/${s.id}`}>
            <Card className="hover:bg-surface">
              <div className="font-medium">{s.name}</div>
              <div className="text-sm text-muted">{s.role}</div>
              <div className="text-xs text-muted mt-1">{summarizeWeeklyHours(s.working_hours)}</div>
              <div className="text-xs text-muted mt-2">
                {s.telegram_chat_id ? "Telegram linked" : "Telegram not linked"}
              </div>
            </Card>
          </Link>
        ))}
      </div>
      <Card>
        <form action={createStaff} className="grid grid-cols-2 gap-3">
          <Input name="name" placeholder="Staff name" required />
          <Input name="role" placeholder="Role" />
          <Button type="submit">Add staff</Button>
        </form>
      </Card>
    </div>
  );
}
```

- [ ] **Step 6: Type-check and build**

Run: `npx tsc --noEmit && npm run build`
Expected: clean.

- [ ] **Step 7: Commit**

```bash
git add src/lib/working-hours.ts tests/lib/working-hours.test.ts src/app/dashboard/staff/page.tsx
git commit -m "feat: restyle staff list, add weekly-hours summary helper"
```

---

### Task 15: Staff detail page (profile + schedule editor + real bookings)

**Files:**
- Create: `src/app/dashboard/staff/[staffId]/page.tsx`
- Create: `src/app/dashboard/staff/[staffId]/actions.ts`
- Test: `tests/app/staff-detail-actions.test.ts`

**Interfaces:**
- Consumes: `getCurrentBusiness()`, `parseWorkingHours()` (existing, `src/app/dashboard/staff/validation.ts`), `summarizeWeeklyHours()` (Task 14).
- Produces: `updateStaffProfile(staffId, formData): Promise<void>`, `updateStaffDay(staffId, day, start, end, enabled): Promise<void>` — form actions; nothing else depends on them.

- [ ] **Step 1: Write the failing test for the day-toggle update's validation reuse**

```ts
// tests/app/staff-detail-actions.test.ts
import { describe, it, expect } from "vitest";
import { buildWorkingHoursPatch } from "@/app/dashboard/staff/[staffId]/validation";

describe("buildWorkingHoursPatch", () => {
  it("adds a day's hours when enabled", () => {
    const current = { monday: { start: "09:00", end: "17:00" } };
    expect(buildWorkingHoursPatch(current, "tuesday", true, "10:00", "18:00")).toEqual({
      monday: { start: "09:00", end: "17:00" },
      tuesday: { start: "10:00", end: "18:00" },
    });
  });

  it("removes a day's hours when disabled", () => {
    const current = { monday: { start: "09:00", end: "17:00" }, tuesday: { start: "10:00", end: "18:00" } };
    expect(buildWorkingHoursPatch(current, "tuesday", false, "10:00", "18:00")).toEqual({
      monday: { start: "09:00", end: "17:00" },
    });
  });

  it("rejects end before start when enabling a day", () => {
    expect(() => buildWorkingHoursPatch({}, "monday", true, "17:00", "09:00")).toThrow(
      "end time must be after start time"
    );
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/app/staff-detail-actions.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement the pure validator (sibling file to the "use server" actions.ts, same pattern as Task 7's original `validation.ts` for services/staff)**

```ts
// src/app/dashboard/staff/[staffId]/validation.ts
type WeeklyHours = Record<string, { start: string; end: string } | null>;

export function buildWorkingHoursPatch(
  current: WeeklyHours,
  day: string,
  enabled: boolean,
  start: string,
  end: string
): WeeklyHours {
  if (!enabled) {
    const { [day]: _removed, ...rest } = current;
    return rest;
  }
  if (end <= start) throw new Error("end time must be after start time");
  return { ...current, [day]: { start, end } };
}
```

- [ ] **Step 4: Implement the server actions**

```ts
// src/app/dashboard/staff/[staffId]/actions.ts
"use server";
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { revalidatePath } from "next/cache";
import { buildWorkingHoursPatch } from "./validation";
import type { Staff } from "@/lib/types/database";

export async function updateStaffProfile(staffId: string, formData: FormData): Promise<void> {
  const business = await getCurrentBusiness();
  if (!business) throw new Error("Not authenticated");

  const supabase = await createServerClient();
  await supabase
    .from("staff")
    .update({
      name: String(formData.get("name") ?? ""),
      role: String(formData.get("role") ?? ""),
      bio: String(formData.get("bio") ?? ""),
    })
    .eq("id", staffId)
    .eq("business_id", business.id);
  revalidatePath(`/dashboard/staff/${staffId}`);
}

export async function updateStaffDay(
  staffId: string,
  day: string,
  enabled: boolean,
  start: string,
  end: string
): Promise<void> {
  const business = await getCurrentBusiness();
  if (!business) throw new Error("Not authenticated");

  const supabase = await createServerClient();
  const { data: staffRow } = await supabase.from("staff").select("*").eq("id", staffId).single();
  const current = (staffRow as Staff).working_hours;
  const updated = buildWorkingHoursPatch(current, day, enabled, start, end);

  await supabase.from("staff").update({ working_hours: updated }).eq("id", staffId).eq("business_id", business.id);
  revalidatePath(`/dashboard/staff/${staffId}`);
}

export async function addBlockedDate(staffId: string, formData: FormData): Promise<void> {
  const business = await getCurrentBusiness();
  if (!business) throw new Error("Not authenticated");

  const date = String(formData.get("date") ?? "");
  const supabase = await createServerClient();
  const { data: staffRow } = await supabase.from("staff").select("*").eq("id", staffId).single();
  const daysOff = [...(staffRow as Staff).days_off, date];

  await supabase.from("staff").update({ days_off: daysOff }).eq("id", staffId).eq("business_id", business.id);
  revalidatePath(`/dashboard/staff/${staffId}`);
}
```

- [ ] **Step 5: Build the page**

```tsx
// src/app/dashboard/staff/[staffId]/page.tsx
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { updateStaffProfile, updateStaffDay, addBlockedDate } from "./actions";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { notFound } from "next/navigation";
import type { Staff, Booking, Service } from "@/lib/types/database";

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

export default async function StaffDetailPage({ params }: { params: Promise<{ staffId: string }> }) {
  const { staffId } = await params;
  const business = await getCurrentBusiness();
  const supabase = await createServerClient();

  const { data: staffRow } = await supabase
    .from("staff")
    .select("*")
    .eq("id", staffId)
    .eq("business_id", business!.id)
    .maybeSingle();
  if (!staffRow) notFound();
  const staff = staffRow as Staff;

  const todayStart = new Date().toISOString().slice(0, 10) + "T00:00:00Z";
  const { data: upcomingBookings } = await supabase
    .from("bookings")
    .select("*")
    .eq("staff_id", staffId)
    .gte("start_at", todayStart)
    .neq("status", "cancelled")
    .order("start_at");

  const { data: services } = await supabase.from("services").select("*").eq("business_id", business!.id);
  const serviceById = new Map(((services as Service[] | null) ?? []).map((s) => [s.id, s]));

  const bookings = (upcomingBookings as Booking[] | null) ?? [];
  const todayStr = new Date().toISOString().slice(0, 10);
  const todaysBookings = bookings.filter((b) => b.start_at.slice(0, 10) === todayStr);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl">{staff.name}</h1>

      <Card className="flex flex-col gap-4">
        <h2 className="font-medium">Profile</h2>
        <form action={updateStaffProfile.bind(null, staffId)} className="grid grid-cols-2 gap-3">
          <Input name="name" defaultValue={staff.name} placeholder="Name" required />
          <Input name="role" defaultValue={staff.role ?? ""} placeholder="Role" />
          <textarea
            name="bio"
            defaultValue={staff.bio ?? ""}
            placeholder="Bio (shown to customers)"
            className="col-span-2 rounded border border-border px-3 py-2 text-sm"
          />
          <Button type="submit" className="col-span-2">Save profile</Button>
        </form>
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-medium">Weekly hours</h2>
        {DAYS.map((day) => {
          const hours = staff.working_hours[day];
          return (
            <form
              key={day}
              action={async (formData: FormData) => {
                "use server";
                await updateStaffDay(
                  staffId,
                  day,
                  formData.get("enabled") === "on",
                  String(formData.get("start") ?? "09:00"),
                  String(formData.get("end") ?? "17:00")
                );
              }}
              className="flex items-center gap-3 text-sm"
            >
              <span className="w-24 capitalize">{day}</span>
              <input type="checkbox" name="enabled" defaultChecked={Boolean(hours)} />
              <Input type="time" name="start" defaultValue={hours?.start ?? "09:00"} className="w-28" />
              <Input type="time" name="end" defaultValue={hours?.end ?? "17:00"} className="w-28" />
              <Button type="submit" variant="secondary">Save</Button>
            </form>
          );
        })}
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-medium">Blocked dates</h2>
        <div className="flex flex-wrap gap-2 text-sm">
          {staff.days_off.map((d) => (
            <span key={d} className="border border-border rounded px-2 py-1">{d}</span>
          ))}
        </div>
        <form action={addBlockedDate.bind(null, staffId)} className="flex gap-2">
          <Input type="date" name="date" required />
          <Button type="submit" variant="secondary">Add blocked date</Button>
        </form>
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-medium">Today ({todaysBookings.length} session{todaysBookings.length === 1 ? "" : "s"})</h2>
        <div className="flex flex-col gap-2">
          {todaysBookings.map((b) => (
            <div key={b.id} className="flex justify-between text-sm border border-border rounded p-2">
              <span>{new Date(b.start_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · {serviceById.get(b.service_id)?.name}</span>
              <Badge status={b.status}>{b.status}</Badge>
            </div>
          ))}
        </div>
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="font-medium">Upcoming</h2>
        <div className="flex flex-col gap-2">
          {bookings.map((b) => (
            <div key={b.id} className="flex justify-between text-sm border border-border rounded p-2">
              <span>{new Date(b.start_at).toLocaleString()} · {serviceById.get(b.service_id)?.name}</span>
              <Badge status={b.status}>{b.status}</Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
```

- [ ] **Step 6: Run the test to verify it passes**

Run: `npx vitest run tests/app/staff-detail-actions.test.ts`
Expected: PASS

- [ ] **Step 7: Type-check and build**

Run: `npx tsc --noEmit && npm run build`
Expected: clean.

- [ ] **Step 8: Commit**

```bash
git add "src/app/dashboard/staff/[staffId]" tests/app/staff-detail-actions.test.ts
git commit -m "feat: add staff detail page with schedule editor and real bookings"
```

---

### Task 16: Design system tokens + fonts

**Files:**
- Modify: `tailwind.config.ts`
- Modify: `src/app/layout.tsx`

**Interfaces:**
- Produces: updated `bg`/`surface`/`surface2`/`ink`/`muted`/`border`/`danger` token values and `font-display`/`font-sans` families, consumed by every existing component (`Button`, `Badge`, `Card`, `Input`) with zero code changes needed in those files since they reference the token names, not literal colors.

- [ ] **Step 1: Update Tailwind tokens to the spec's palette (spec §8)**

```ts
// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: "#F9FAFB",
        surface: "#FFFFFF",
        surface2: "#F4F4F6",
        ink: "#09090B",
        muted: "#71717A",
        placeholder: "#A1A1AA",
        border: "#E4E4E7",
        "border-strong": "#D4D4D8",
        danger: "#BA1A1A",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        sans: ["var(--font-sans)", "sans-serif"],
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "4px",
        md: "8px",
      },
    },
  },
  plugins: [],
};
export default config;
```

- [ ] **Step 2: Swap fonts**

```tsx
// src/app/layout.tsx
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";

const display = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-display", weight: ["500", "600"] });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="bg-bg text-ink font-sans">{children}</body>
    </html>
  );
}
```

- [ ] **Step 3: Card component's border radius should move from 4px to 8px per spec §8 (cards get the larger radius; buttons/inputs/badges keep 4px, already the Tailwind default `rounded`)**

Modify `src/components/ui/Card.tsx`'s className from `"rounded border border-border bg-white p-4"` to `"rounded-md border border-border bg-surface p-6"` (also switching the hardcoded `bg-white` to the `surface` token, and padding to the spec's 24px/`space-lg`).

- [ ] **Step 4: Update `Badge`'s status colors to match the redefined pill treatment (spec §8) — pending becomes a filled light-gray pill instead of outlined-transparent, completed uses the canvas/muted-text combination instead of `surface2`, cancelled becomes a dashed border instead of strikethrough. `no_show` is unchanged (the spec's deliberate reserved-red exception).**

```tsx
// src/components/ui/Badge.tsx
import { clsx } from "clsx";
import type { BookingStatus } from "@/lib/types/database";

const styles: Record<BookingStatus, string> = {
  confirmed: "bg-ink text-white border border-ink",
  pending: "bg-surface2 text-ink border border-border",
  completed: "bg-bg text-muted border border-border",
  cancelled: "bg-transparent text-muted border border-dashed border-border-strong",
  no_show: "bg-danger text-white border border-danger",
};

export function Badge({
  status,
  children,
}: {
  status: BookingStatus;
  children: React.ReactNode;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-medium",
        styles[status]
      )}
    >
      {children}
    </span>
  );
}
```

- [ ] **Step 6: Type-check and build**

Run: `npx tsc --noEmit && npm run build`
Expected: clean — no component references the old literal hex values, so this is purely additive/renaming at the token level.

- [ ] **Step 7: Run the existing Badge test to confirm the restyle doesn't break it**

Run: `npx vitest run tests/components/ui.test.tsx`
Expected: PASS unmodified — the test asserts `"bg-ink"` for confirmed, `"border-border"` (and not `"bg-ink"`) for pending, and `"bg-danger"` for no_show; all three still hold under the new class strings.

- [ ] **Step 8: Commit**

```bash
git add tailwind.config.ts src/app/layout.tsx src/components/ui/Card.tsx src/components/ui/Badge.tsx
git commit -m "feat: apply the Aptly design system tokens and fonts"
```

---

### Task 17: Landing page rebuild

**Files:**
- Modify: `src/app/page.tsx`
- Delete: unused default Next.js assets this page no longer references (`src/app/favicon.ico` stays — that's the browser tab icon, unrelated)

**Interfaces:**
- Consumes: `Button`, `Card` (existing components).
- Produces: nothing consumed elsewhere — this is the root route.

- [ ] **Step 1: Replace the create-next-app boilerplate**

```tsx
// src/app/page.tsx
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const STEPS = [
  { title: "Set up your shop", body: "Add your services, staff, and hours in minutes." },
  { title: "Share your link", body: "Your business gets a page customers can book from directly." },
  { title: "Get booked", body: "Confirmations, reminders, and staff alerts happen automatically." },
];

export default function LandingPage() {
  return (
    <main className="flex flex-col">
      <section className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-display text-5xl mb-4">Booking, without the back-and-forth</h1>
        <p className="text-muted text-lg mb-10">
          Aptly connects independent businesses with the customers who book them.
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/signup"><Button>For businesses</Button></Link>
          <Link href="/customer/signup"><Button variant="secondary">Book an appointment</Button></Link>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 pb-24 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {STEPS.map((step) => (
          <Card key={step.title}>
            <div className="font-medium mb-2">{step.title}</div>
            <div className="text-sm text-muted">{step.body}</div>
          </Card>
        ))}
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted">
        © {new Date().getFullYear()} Aptly
      </footer>
    </main>
  );
}
```

- [ ] **Step 2: Type-check and build**

Run: `npx tsc --noEmit && npm run build`
Expected: clean.

- [ ] **Step 3: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: rebuild landing page with business/customer paths"
```

---

### Task 18: Final full-suite verification

**Files:** none (verification-only task)

- [ ] **Step 1: Run the entire test suite**

Run: `npx vitest run`
Expected: every suite passes except `tests/rls/rls.test.ts` (needs a live Supabase instance/env vars, a known environment limitation since the original build) and the `describe.skip`'d `tests/lib/availability.race.test.ts`.

- [ ] **Step 2: Type-check and build**

Run: `npx tsc --noEmit && npm run build`
Expected: clean, every route in the build output reflects the new `/customer/**` tree and the removed `/b/**` tree.

- [ ] **Step 3: Manual smoke test** (requires `.env.local` with real Supabase credentials, already configured)

Run: `npm run dev`, then walk through: business signup → add a service → add a staff member (with a photo/bio) → open the staff detail page and set weekly hours → in a separate/incognito session, customer signup → browse the marketplace → open the shop → book (choosing the staff member) → confirm the booking shows up in the business's Calendar and the staff member's detail page → cancel it from My Bookings.

- [ ] **Step 4: Update the SDD ledger**

Append a completion summary to `.superpowers/sdd/2026-09-19-booking-mvp/progress.md` noting this plan's tasks and their commits (same convention as the original 22-task build's ledger).
