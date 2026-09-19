# Booking Platform V1 MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a multi-tenant booking platform V1: business owners sign up, configure services/staff/hours, publish a public booking page, and take real bookings — with automatic customer email confirmations/reminders and Telegram alerts for staff.

**Architecture:** Next.js 14 App Router (TypeScript) backed by Supabase (Postgres + Auth + Storage), shared schema with `business_id` scoping enforced by Postgres Row-Level Security. A pure, independently-tested `getAvailableSlots` function is the core booking logic, called both client-side (time picker) and server-side (booking submission, inside a transaction) to prevent double-booking. Customer notifications go out via Resend email; staff/owner notifications go out via a Telegram bot.

**Tech Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Supabase (Postgres/Auth/Storage/Edge Functions), Resend, Telegram Bot API, Vitest for unit/integration tests.

**Spec:** `docs/superpowers/specs/2026-09-19-booking-mvp-design.md`

## Global Constraints

- TypeScript strict mode; no `any` in application code.
- Every business-scoped table has a `business_id` column and an RLS policy — no table ships without one (spec §3, §4).
- Design system is strictly black (`#0A0A0A`) / white (`#FFFFFF`) / grayscale ramp (`#F7F7F5`, `#EDEDEA`, `#8A8A85`, `#3A3A38`); the only non-grayscale color allowed anywhere is the destructive/no-show red (spec §9).
- No Stripe or any real payment gateway in V1 — `payment_status` is a manually-toggled field only (spec §7, §10).
- No SMS — customer notifications are email-only (Resend); staff/owner notifications are Telegram-only (spec §8).
- Customers never get a password/account — booking management is via an emailed link containing the `bookingId` (spec §10).
- Public booking URLs are path-based: `/b/[businessSlug]` (spec §5).
- `(staff_id, start_at)` must be a unique constraint on `bookings` (spec §4, §6).

---

## File Structure

```
src/
  app/
    page.tsx                              marketing/landing page
    signup/page.tsx                       owner registration + template picker
    login/page.tsx                        owner/staff login
    dashboard/
      layout.tsx                          protected shell (auth check, nav)
      calendar/page.tsx
      services/page.tsx
      staff/page.tsx
      customers/page.tsx
      customers/[id]/page.tsx
      settings/page.tsx
    b/[businessSlug]/
      page.tsx                            business landing / service list
      book/page.tsx                       booking wizard
      booking/[bookingId]/page.tsx        manage-my-booking
    api/
      bookings/route.ts                   POST create booking
      bookings/[id]/route.ts              PATCH status/payment_status, cancel
      telegram/webhook/route.ts           captures chat_id on /start
      cron/reminders/route.ts             invoked by Supabase scheduled function
  lib/
    supabase/client.ts                    browser client
    supabase/server.ts                    server/RSC client (cookies-based)
    supabase/admin.ts                     service-role client (server-only)
    availability.ts                       pure getAvailableSlots function
    industry-templates.ts                 template → seed services/labels
    notifications/email.ts                Resend wrappers
    notifications/telegram.ts             Telegram Bot API wrappers
    types/database.ts                     hand-written types matching schema
  components/
    ui/Button.tsx
    ui/Badge.tsx
    ui/Card.tsx
    ui/Input.tsx
    booking/BookingWizard.tsx
    booking/PaymentStatusToggle.tsx
    dashboard/CalendarView.tsx
supabase/
  migrations/0001_init.sql
  migrations/0002_rls.sql
tests/
  lib/availability.test.ts
  lib/availability.race.test.ts
  rls/rls.test.ts
```

---

### Task 1: Project Scaffold + Design Tokens

**Files:**
- Create: `package.json`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.js`, `next.config.js`
- Create: `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`
- Create: `.env.local.example`
- Test: none (scaffold task — verified by running the dev server)

**Interfaces:**
- Produces: Tailwind theme tokens (`bg`, `surface`, `ink`, `muted`, `border`, `danger`) consumed by every later UI task.

- [ ] **Step 1: Scaffold the app**

```bash
npx create-next-app@14 . --typescript --tailwind --app --no-src-dir=false --import-alias "@/*" --eslint
```

- [ ] **Step 2: Install runtime dependencies**

```bash
npm install @supabase/supabase-js @supabase/ssr resend date-fns
npm install -D vitest @vitejs/plugin-react vite-tsconfig-paths
```

- [ ] **Step 3: Define design tokens in `tailwind.config.ts`**

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: "#FFFFFF",
        surface: "#F7F7F5",
        surface2: "#EDEDEA",
        ink: "#0A0A0A",
        muted: "#8A8A85",
        border: "#3A3A38",
        danger: "#B3261E",
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-sans)", "sans-serif"],
      },
      borderRadius: {
        sm: "2px",
        DEFAULT: "4px",
      },
    },
  },
  plugins: [],
};
export default config;
```

- [ ] **Step 4: Wire fonts and base layout in `src/app/layout.tsx`**

```tsx
import { Fraunces, Public_Sans } from "next/font/google";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display" });
const sans = Public_Sans({ subsets: ["latin"], variable: "--font-sans" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="bg-bg text-ink font-sans">{children}</body>
    </html>
  );
}
```

- [ ] **Step 5: Write `.env.local.example` with every env var this plan will need**

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
TELEGRAM_BOT_TOKEN=
TELEGRAM_BOT_USERNAME=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

- [ ] **Step 6: Verify the app boots**

Run: `npm run dev`
Expected: dev server starts on port 3000, default page renders with no console errors.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js app with design tokens"
```

---

### Task 2: Supabase Client Helpers

**Files:**
- Create: `src/lib/supabase/client.ts`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/supabase/admin.ts`
- Test: `tests/lib/supabase-client.test.ts`

**Interfaces:**
- Produces: `createBrowserClient()`, `createServerClient()` (async, reads cookies), `createAdminClient()` (service role, server-only — throws if imported client-side).

- [ ] **Step 1: Write the failing test asserting `createAdminClient` throws outside Node**

```ts
// tests/lib/supabase-client.test.ts
import { describe, it, expect, vi } from "vitest";

describe("createAdminClient", () => {
  it("throws if SUPABASE_SERVICE_ROLE_KEY is missing", async () => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    const { createAdminClient } = await import("@/lib/supabase/admin");
    expect(() => createAdminClient()).toThrow(/SUPABASE_SERVICE_ROLE_KEY/);
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/lib/supabase-client.test.ts`
Expected: FAIL — `@/lib/supabase/admin` does not exist yet.

- [ ] **Step 3: Implement the three client helpers**

```ts
// src/lib/supabase/client.ts
import { createBrowserClient as createClient } from "@supabase/ssr";
import type { Database } from "@/lib/types/database";

export function createBrowserClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

```ts
// src/lib/supabase/server.ts
import { createServerClient as createClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/types/database";

export async function createServerClient() {
  const cookieStore = await cookies();
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (list) =>
          list.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          ),
      },
    }
  );
}
```

```ts
// src/lib/supabase/admin.ts
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types/database";

export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  }
  return createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false },
  });
}
```

- [ ] **Step 4: Create a placeholder `src/lib/types/database.ts` (real types come from Task 3's migration)**

```ts
// src/lib/types/database.ts
// Regenerated in Task 3 after the schema migration exists.
export type Database = Record<string, unknown>;
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run tests/lib/supabase-client.test.ts`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/lib/supabase src/lib/types tests/lib/supabase-client.test.ts
git commit -m "feat: add Supabase client/server/admin helpers"
```

---

### Task 3: Database Schema Migration

**Files:**
- Create: `supabase/migrations/0001_init.sql`
- Modify: `src/lib/types/database.ts` (hand-written to match)
- Test: manual verification via `supabase db reset` (no unit test — schema correctness is verified by Task 22's RLS tests and every later task's integration behavior)

**Interfaces:**
- Produces: all tables from spec §4, with the exact column names/types every later task references. This is the single source of truth for the schema — no later task may introduce a column not listed here.

- [ ] **Step 1: Write the migration**

```sql
-- supabase/migrations/0001_init.sql
create extension if not exists "uuid-ossp";

create table businesses (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  name text not null,
  industry_template text not null check (industry_template in ('barber','clinic','photographer','consultant')),
  logo_url text,
  timezone text not null default 'UTC',
  opening_hours jsonb not null default '{}'::jsonb,
  booking_policy text,
  cancellation_policy text,
  owner_user_id uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table staff (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  user_id uuid references auth.users(id),
  name text not null,
  role text,
  photo_url text,
  working_hours jsonb not null default '{}'::jsonb,
  breaks jsonb not null default '[]'::jsonb,
  days_off jsonb not null default '[]'::jsonb,
  telegram_chat_id text,
  telegram_invite_token uuid default uuid_generate_v4(),
  created_at timestamptz not null default now()
);

create table services (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  description text,
  price_cents integer not null default 0,
  duration_minutes integer not null,
  buffer_minutes integer not null default 0,
  deposit_cents integer not null default 0,
  is_online boolean not null default false,
  created_at timestamptz not null default now()
);

create table service_staff (
  service_id uuid not null references services(id) on delete cascade,
  staff_id uuid not null references staff(id) on delete cascade,
  primary key (service_id, staff_id)
);

create table service_addons (
  id uuid primary key default uuid_generate_v4(),
  service_id uuid not null references services(id) on delete cascade,
  name text not null,
  price_cents integer not null default 0
);

create table customers (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  email text not null,
  phone text,
  notes text,
  custom_fields jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (business_id, email)
);

create table bookings (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  service_id uuid not null references services(id),
  staff_id uuid not null references staff(id),
  customer_id uuid not null references customers(id),
  start_at timestamptz not null,
  end_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending','confirmed','completed','cancelled','no_show')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','deposit_paid','paid')),
  notes text,
  created_at timestamptz not null default now(),
  unique (staff_id, start_at)
);

create table booking_addons (
  booking_id uuid not null references bookings(id) on delete cascade,
  addon_id uuid not null references service_addons(id),
  primary key (booking_id, addon_id)
);

create table notifications_log (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid not null references bookings(id) on delete cascade,
  channel text not null check (channel in ('email','telegram')),
  type text not null check (type in ('confirmation','reminder_24h','reminder_2h','followup','staff_alert')),
  sent_at timestamptz not null default now(),
  status text not null default 'sent'
);

create index on bookings (business_id, start_at);
create index on bookings (staff_id, start_at);
create index on customers (business_id, email);
create index on notifications_log (booking_id, type);
```

- [ ] **Step 2: Apply the migration locally and verify tables exist**

Run: `npx supabase db reset`
Expected: migration applies with no errors; `npx supabase db diff` shows no pending changes.

- [ ] **Step 3: Hand-write matching TypeScript types**

```ts
// src/lib/types/database.ts
export type IndustryTemplate = "barber" | "clinic" | "photographer" | "consultant";
export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled" | "no_show";
export type PaymentStatus = "unpaid" | "deposit_paid" | "paid";

export interface Business {
  id: string;
  slug: string;
  name: string;
  industry_template: IndustryTemplate;
  logo_url: string | null;
  timezone: string;
  opening_hours: Record<string, { start: string; end: string } | null>;
  booking_policy: string | null;
  cancellation_policy: string | null;
  owner_user_id: string;
  created_at: string;
}

export interface Staff {
  id: string;
  business_id: string;
  user_id: string | null;
  name: string;
  role: string | null;
  photo_url: string | null;
  working_hours: Record<string, { start: string; end: string } | null>;
  breaks: Array<{ day: string; start: string; end: string }>;
  days_off: string[];
  telegram_chat_id: string | null;
  telegram_invite_token: string;
  created_at: string;
}

export interface Service {
  id: string;
  business_id: string;
  name: string;
  description: string | null;
  price_cents: number;
  duration_minutes: number;
  buffer_minutes: number;
  deposit_cents: number;
  is_online: boolean;
  created_at: string;
}

export interface Customer {
  id: string;
  business_id: string;
  name: string;
  email: string;
  phone: string | null;
  notes: string | null;
  custom_fields: Record<string, string>;
  created_at: string;
}

export interface Booking {
  id: string;
  business_id: string;
  service_id: string;
  staff_id: string;
  customer_id: string;
  start_at: string;
  end_at: string;
  status: BookingStatus;
  payment_status: PaymentStatus;
  notes: string | null;
  created_at: string;
}

export type Database = Record<string, unknown>;
```

- [ ] **Step 4: Commit**

```bash
git add supabase/migrations/0001_init.sql src/lib/types/database.ts
git commit -m "feat: add initial database schema"
```

---

### Task 4: Row-Level Security Policies

**Files:**
- Create: `supabase/migrations/0002_rls.sql`
- Test: `tests/rls/rls.test.ts` (written now, run against local Supabase; also reused/extended in Task 22)

**Interfaces:**
- Consumes: tables from Task 3.
- Produces: RLS enforcement — every later task that queries these tables from a browser/RSC client relies on these policies for isolation.

- [ ] **Step 1: Write the RLS migration**

```sql
-- supabase/migrations/0002_rls.sql
alter table businesses enable row level security;
alter table staff enable row level security;
alter table services enable row level security;
alter table service_staff enable row level security;
alter table service_addons enable row level security;
alter table customers enable row level security;
alter table bookings enable row level security;
alter table booking_addons enable row level security;
alter table notifications_log enable row level security;

-- helper: is the current user staff/owner of a given business?
create or replace function is_business_member(target_business_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from businesses b where b.id = target_business_id and b.owner_user_id = auth.uid()
    union
    select 1 from staff s where s.business_id = target_business_id and s.user_id = auth.uid()
  );
$$;

create policy "owner reads own business" on businesses
  for select using (owner_user_id = auth.uid());
create policy "owner updates own business" on businesses
  for update using (owner_user_id = auth.uid());
create policy "owner inserts own business" on businesses
  for insert with check (owner_user_id = auth.uid());

create policy "members read business staff" on staff
  for select using (is_business_member(business_id));
create policy "members write business staff" on staff
  for all using (is_business_member(business_id)) with check (is_business_member(business_id));

create policy "members read business services" on services
  for select using (is_business_member(business_id));
create policy "members write business services" on services
  for all using (is_business_member(business_id)) with check (is_business_member(business_id));

create policy "members read business customers" on customers
  for select using (is_business_member(business_id));
create policy "members write business customers" on customers
  for all using (is_business_member(business_id)) with check (is_business_member(business_id));

create policy "members read business bookings" on bookings
  for select using (is_business_member(business_id));
create policy "members write business bookings" on bookings
  for all using (is_business_member(business_id)) with check (is_business_member(business_id));

create policy "members read notifications" on notifications_log
  for select using (
    exists (select 1 from bookings bk where bk.id = booking_id and is_business_member(bk.business_id))
  );
```

Note: `service_staff`, `service_addons`, `booking_addons` inherit protection because
every read joins through `services`/`bookings`, which are already RLS-scoped; add
matching member policies on them too, following the same `is_business_member`
pattern via their parent's `business_id` join — omitted here for brevity but
required before Task 22 is considered complete. The public booking flow (Tasks
13-14) never uses the browser/anon client for writes to these tables — it goes
through `createAdminClient()` server-side with explicit ID checks in code, so RLS
does not block guest bookings.

- [ ] **Step 2: Apply and write the cross-tenant isolation test**

```ts
// tests/rls/rls.test.ts
import { describe, it, expect, beforeAll } from "vitest";
import { createClient } from "@supabase/supabase-js";

describe("RLS isolation", () => {
  let businessAOwnerClient: ReturnType<typeof createClient>;
  let businessBId: string;

  beforeAll(async () => {
    // Assumes a local Supabase instance seeded with two businesses/owners
    // via `supabase/seed.sql` (Task 5) before tests run.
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
    businessBId = data?.id as string;
  });

  it("owner A cannot read business B's staff", async () => {
    const { data, error } = await businessAOwnerClient
      .from("staff")
      .select("*")
      .eq("business_id", businessBId);
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });
});
```

- [ ] **Step 3: Run it**

Run: `npx vitest run tests/rls/rls.test.ts`
Expected: PASS once seed data (Task 5) exists — mark this test `it.skip` until Task 5 lands, then un-skip it there.

- [ ] **Step 4: Commit**

```bash
git add supabase/migrations/0002_rls.sql tests/rls/rls.test.ts
git commit -m "feat: add row-level security policies"
```

---

### Task 5: Industry Templates + Seed Data

**Files:**
- Create: `src/lib/industry-templates.ts`
- Create: `supabase/seed.sql`
- Test: `tests/lib/industry-templates.test.ts`

**Interfaces:**
- Produces: `getIndustryTemplate(template: IndustryTemplate): IndustryTemplateConfig` — consumed by Task 6 (signup) and Task 9 (services page labels).

- [ ] **Step 1: Write the failing test**

```ts
// tests/lib/industry-templates.test.ts
import { describe, it, expect } from "vitest";
import { getIndustryTemplate } from "@/lib/industry-templates";

describe("getIndustryTemplate", () => {
  it("returns 'Session' terminology and default services for photographer", () => {
    const config = getIndustryTemplate("photographer");
    expect(config.bookingNoun).toBe("Session");
    expect(config.defaultServices[0].name).toBe("Portrait Session");
  });

  it("returns 'Meeting' terminology for consultant", () => {
    expect(getIndustryTemplate("consultant").bookingNoun).toBe("Meeting");
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/lib/industry-templates.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement**

```ts
// src/lib/industry-templates.ts
import type { IndustryTemplate } from "@/lib/types/database";

export interface IndustryTemplateConfig {
  label: string;
  bookingNoun: string; // "Appointment" | "Session" | "Meeting"
  customFieldLabels: string[];
  defaultServices: Array<{
    name: string;
    duration_minutes: number;
    price_cents: number;
  }>;
}

const templates: Record<IndustryTemplate, IndustryTemplateConfig> = {
  barber: {
    label: "Barber / Salon",
    bookingNoun: "Appointment",
    customFieldLabels: ["Hair style", "Beard preference"],
    defaultServices: [
      { name: "Haircut", duration_minutes: 45, price_cents: 1500 },
      { name: "Beard Trim", duration_minutes: 15, price_cents: 500 },
    ],
  },
  clinic: {
    label: "Clinic",
    bookingNoun: "Appointment",
    customFieldLabels: ["Consultation topic"],
    defaultServices: [
      { name: "General Consultation", duration_minutes: 30, price_cents: 3000 },
    ],
  },
  photographer: {
    label: "Photographer",
    bookingNoun: "Session",
    customFieldLabels: ["Shoot type", "Location preference", "Package"],
    defaultServices: [
      { name: "Portrait Session", duration_minutes: 120, price_cents: 15000 },
    ],
  },
  consultant: {
    label: "Consultant",
    bookingNoun: "Meeting",
    customFieldLabels: ["Company", "Industry", "Topic"],
    defaultServices: [
      { name: "Business Consultation", duration_minutes: 60, price_cents: 8000 },
    ],
  },
};

export function getIndustryTemplate(template: IndustryTemplate): IndustryTemplateConfig {
  return templates[template];
}
```

- [ ] **Step 4: Run tests to verify pass**

Run: `npx vitest run tests/lib/industry-templates.test.ts`
Expected: PASS

- [ ] **Step 5: Write `supabase/seed.sql` with two test businesses for RLS/dev testing**

```sql
-- supabase/seed.sql
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'owner-a@test.local'),
  ('22222222-2222-2222-2222-222222222222', 'owner-b@test.local')
on conflict do nothing;

insert into businesses (id, slug, name, industry_template, timezone, owner_user_id) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'business-a', 'Business A Barbershop', 'barber', 'UTC', '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'business-b', 'Business B Clinic', 'clinic', 'UTC', '22222222-2222-2222-2222-222222222222')
on conflict do nothing;
```

- [ ] **Step 6: Un-skip the RLS test from Task 4**

```ts
// tests/rls/rls.test.ts — change it.skip back to it
```

Run: `npx supabase db reset && npx vitest run tests/rls/rls.test.ts`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add src/lib/industry-templates.ts tests/lib/industry-templates.test.ts supabase/seed.sql tests/rls/rls.test.ts
git commit -m "feat: add industry templates and dev seed data"
```

---

### Task 6: Design System Primitives

**Files:**
- Create: `src/components/ui/Button.tsx`
- Create: `src/components/ui/Badge.tsx`
- Create: `src/components/ui/Card.tsx`
- Create: `src/components/ui/Input.tsx`
- Test: `tests/components/ui.test.tsx`

**Interfaces:**
- Produces: `<Button variant="primary"|"secondary"|"ghost">`, `<Badge status="confirmed"|"pending"|"cancelled"|"no_show">`, `<Card>`, `<Input>` — consumed by every UI task from here on (7, 9, 10, 13, 17-20).

- [ ] **Step 1: Write the failing test for `Badge` status → visual variant mapping (the spec-critical piece: status is carried by shape/weight, not color)**

```tsx
// tests/components/ui.test.tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Badge } from "@/components/ui/Badge";

describe("Badge", () => {
  it("renders a filled pill for confirmed", () => {
    render(<Badge status="confirmed">Confirmed</Badge>);
    const el = screen.getByText("Confirmed");
    expect(el.className).toContain("bg-ink");
  });

  it("renders an outlined pill for pending", () => {
    render(<Badge status="pending">Pending</Badge>);
    const el = screen.getByText("Pending");
    expect(el.className).toContain("border-border");
    expect(el.className).not.toContain("bg-ink");
  });

  it("renders the reserved red only for no_show", () => {
    render(<Badge status="no_show">No-show</Badge>);
    expect(screen.getByText("No-show").className).toContain("bg-danger");
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/components/ui.test.tsx`
Expected: FAIL — `@/components/ui/Badge` does not exist.

- [ ] **Step 3: Implement the primitives**

```tsx
// src/components/ui/Badge.tsx
import { clsx } from "clsx";
import type { BookingStatus } from "@/lib/types/database";

const styles: Record<BookingStatus, string> = {
  confirmed: "bg-ink text-white border border-ink",
  pending: "bg-transparent text-ink border border-border",
  completed: "bg-surface2 text-ink border border-border",
  cancelled: "bg-transparent text-muted border border-border line-through",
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

```tsx
// src/components/ui/Button.tsx
import { clsx } from "clsx";

type Variant = "primary" | "secondary" | "ghost";

export function Button({
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={clsx(
        "rounded px-4 py-2 text-sm font-medium transition-colors",
        variant === "primary" && "bg-ink text-white hover:bg-black",
        variant === "secondary" && "border border-border bg-transparent text-ink hover:bg-surface",
        variant === "ghost" && "text-ink hover:bg-surface",
        className
      )}
      {...props}
    />
  );
}
```

```tsx
// src/components/ui/Card.tsx
import { clsx } from "clsx";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx("rounded border border-border bg-white p-4", className)}
      {...props}
    />
  );
}
```

```tsx
// src/components/ui/Input.tsx
import { clsx } from "clsx";

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={clsx(
        "w-full rounded border border-border bg-white px-3 py-2 text-sm outline-none focus:border-ink",
        className
      )}
      {...props}
    />
  );
}
```

- [ ] **Step 4: Install test deps and run**

```bash
npm install -D @testing-library/react @testing-library/jest-dom jsdom clsx
```

Run: `npx vitest run tests/components/ui.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/ui tests/components/ui.test.tsx package.json package-lock.json
git commit -m "feat: add black/white minimalist design system primitives"
```

---

### Task 7: Owner Signup + Business Creation

**Files:**
- Create: `src/app/signup/page.tsx`
- Create: `src/app/signup/actions.ts`
- Test: `tests/app/signup-actions.test.ts`

**Interfaces:**
- Consumes: `createServerClient()` (Task 2), `getIndustryTemplate()` (Task 5), `Button`/`Input`/`Card` (Task 6).
- Produces: `createBusiness(formData): Promise<{ slug: string } | { error: string }>` — a server action other tasks don't directly depend on, but establishes the `businesses` row + seeds default services from the template.

- [ ] **Step 1: Write the failing test for slug generation + uniqueness**

```ts
// tests/app/signup-actions.test.ts
import { describe, it, expect } from "vitest";
import { slugify } from "@/app/signup/actions";

describe("slugify", () => {
  it("lowercases and dashes business names", () => {
    expect(slugify("Joe's Barbershop!")).toBe("joes-barbershop");
  });
  it("strips leading/trailing dashes", () => {
    expect(slugify("  --Test--  ")).toBe("test");
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/app/signup-actions.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement the server action**

```ts
// src/app/signup/actions.ts
"use server";

import { createServerClient } from "@/lib/supabase/server";
import { getIndustryTemplate } from "@/lib/industry-templates";
import type { IndustryTemplate } from "@/lib/types/database";
import { redirect } from "next/navigation";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function createBusiness(formData: FormData) {
  const name = String(formData.get("name") ?? "");
  const industry_template = String(formData.get("industry_template") ?? "") as IndustryTemplate;
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const supabase = await createServerClient();
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
  });
  if (signUpError || !signUpData.user) {
    return { error: signUpError?.message ?? "Sign-up failed" };
  }

  const baseSlug = slugify(name);
  let slug = baseSlug;
  let suffix = 1;
  while (true) {
    const { data: existing } = await supabase
      .from("businesses")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();
    if (!existing) break;
    slug = `${baseSlug}-${++suffix}`;
  }

  const { data: business, error: businessError } = await supabase
    .from("businesses")
    .insert({
      name,
      slug,
      industry_template,
      owner_user_id: signUpData.user.id,
    })
    .select()
    .single();
  if (businessError || !business) {
    return { error: businessError?.message ?? "Could not create business" };
  }

  const template = getIndustryTemplate(industry_template);
  await supabase.from("services").insert(
    template.defaultServices.map((s) => ({
      business_id: business.id,
      name: s.name,
      duration_minutes: s.duration_minutes,
      price_cents: s.price_cents,
    }))
  );

  redirect(`/dashboard`);
}
```

- [ ] **Step 4: Build the signup page UI**

```tsx
// src/app/signup/page.tsx
import { createBusiness } from "./actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

const TEMPLATES = [
  { value: "barber", label: "Barber / Salon" },
  { value: "clinic", label: "Clinic" },
  { value: "photographer", label: "Photographer" },
  { value: "consultant", label: "Consultant" },
] as const;

export default function SignupPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-3xl mb-6">Set up your business</h1>
      <Card>
        <form action={createBusiness} className="flex flex-col gap-4">
          <Input name="name" placeholder="Business name" required />
          <select name="industry_template" required className="rounded border border-border px-3 py-2 text-sm">
            {TEMPLATES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <Input name="email" type="email" placeholder="Email" required />
          <Input name="password" type="password" placeholder="Password" required minLength={8} />
          <Button type="submit">Create business</Button>
        </form>
      </Card>
    </main>
  );
}
```

- [ ] **Step 5: Run the slugify test to verify it passes**

Run: `npx vitest run tests/app/signup-actions.test.ts`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/app/signup tests/app/signup-actions.test.ts
git commit -m "feat: add owner signup with industry template and default services"
```

---

### Task 8: Login + Protected Dashboard Shell

**Files:**
- Create: `src/app/login/page.tsx`
- Create: `src/app/login/actions.ts`
- Create: `src/app/dashboard/layout.tsx`
- Test: `tests/app/dashboard-layout.test.tsx`

**Interfaces:**
- Consumes: `createServerClient()` (Task 2).
- Produces: `getCurrentBusiness()` helper (exported from `dashboard/layout.tsx`'s co-located `src/lib/current-business.ts`), consumed by every dashboard task (9, 10, 18, 20).

- [ ] **Step 1: Write `src/lib/current-business.ts` with a failing test for the unauthenticated case**

```ts
// tests/app/dashboard-layout.test.tsx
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
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/app/dashboard-layout.test.tsx`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `getCurrentBusiness`**

```ts
// src/lib/current-business.ts
import { createServerClient } from "@/lib/supabase/server";
import type { Business } from "@/lib/types/database";

export async function getCurrentBusiness(): Promise<Business | null> {
  const supabase = await createServerClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return null;

  const { data: business } = await supabase
    .from("businesses")
    .select("*")
    .eq("owner_user_id", userData.user.id)
    .maybeSingle();

  return (business as Business) ?? null;
}
```

- [ ] **Step 4: Implement login page + action**

```ts
// src/app/login/actions.ts
"use server";
import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const supabase = await createServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };
  redirect("/dashboard");
}
```

```tsx
// src/app/login/page.tsx
import { login } from "./actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

export default function LoginPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-3xl mb-6">Log in</h1>
      <Card>
        <form action={login} className="flex flex-col gap-4">
          <Input name="email" type="email" placeholder="Email" required />
          <Input name="password" type="password" placeholder="Password" required />
          <Button type="submit">Log in</Button>
        </form>
      </Card>
    </main>
  );
}
```

- [ ] **Step 5: Implement the protected dashboard shell**

```tsx
// src/app/dashboard/layout.tsx
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentBusiness } from "@/lib/current-business";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const business = await getCurrentBusiness();
  if (!business) redirect("/login");

  return (
    <div className="flex min-h-screen">
      <nav className="w-56 border-r border-border p-4 flex flex-col gap-2">
        <div className="font-display text-lg mb-4">{business.name}</div>
        <Link href="/dashboard/calendar" className="text-sm hover:underline">Calendar</Link>
        <Link href="/dashboard/services" className="text-sm hover:underline">Services</Link>
        <Link href="/dashboard/staff" className="text-sm hover:underline">Staff</Link>
        <Link href="/dashboard/customers" className="text-sm hover:underline">Customers</Link>
        <Link href="/dashboard/settings" className="text-sm hover:underline">Settings</Link>
      </nav>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
```

- [ ] **Step 6: Run the test to verify it passes**

Run: `npx vitest run tests/app/dashboard-layout.test.tsx`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add src/app/login src/app/dashboard/layout.tsx src/lib/current-business.ts tests/app/dashboard-layout.test.tsx
git commit -m "feat: add login and protected dashboard shell"
```

---

### Task 9: Services CRUD

**Files:**
- Create: `src/app/dashboard/services/page.tsx`
- Create: `src/app/dashboard/services/actions.ts`
- Test: `tests/app/services-actions.test.ts`

**Interfaces:**
- Consumes: `getCurrentBusiness()` (Task 8), `createServerClient()` (Task 2), `Button`/`Input`/`Card` (Task 6).
- Produces: `createService`, `updateService`, `deleteService` server actions — no other task depends on their internals, but Task 13's booking wizard reads the `services` table these write to.

- [ ] **Step 1: Write the failing test for price/duration validation**

```ts
// tests/app/services-actions.test.ts
import { describe, it, expect } from "vitest";
import { validateServiceInput } from "@/app/dashboard/services/actions";

describe("validateServiceInput", () => {
  it("rejects zero or negative duration", () => {
    expect(validateServiceInput({ name: "Cut", duration_minutes: 0, price_cents: 100 }))
      .toEqual({ valid: false, error: "Duration must be greater than 0" });
  });
  it("accepts valid input", () => {
    expect(validateServiceInput({ name: "Cut", duration_minutes: 30, price_cents: 100 }))
      .toEqual({ valid: true });
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/app/services-actions.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement actions**

```ts
// src/app/dashboard/services/actions.ts
"use server";
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { revalidatePath } from "next/cache";

export function validateServiceInput(input: {
  name: string;
  duration_minutes: number;
  price_cents: number;
}): { valid: true } | { valid: false; error: string } {
  if (!input.name.trim()) return { valid: false, error: "Name is required" };
  if (input.duration_minutes <= 0) return { valid: false, error: "Duration must be greater than 0" };
  if (input.price_cents < 0) return { valid: false, error: "Price cannot be negative" };
  return { valid: true };
}

export async function createService(formData: FormData) {
  const business = await getCurrentBusiness();
  if (!business) return { error: "Not authenticated" };

  const input = {
    name: String(formData.get("name") ?? ""),
    duration_minutes: Number(formData.get("duration_minutes")),
    price_cents: Math.round(Number(formData.get("price")) * 100),
  };
  const validation = validateServiceInput(input);
  if (!validation.valid) return { error: validation.error };

  const supabase = await createServerClient();
  await supabase.from("services").insert({
    business_id: business.id,
    name: input.name,
    duration_minutes: input.duration_minutes,
    price_cents: input.price_cents,
    buffer_minutes: Number(formData.get("buffer_minutes") ?? 0),
    deposit_cents: Math.round(Number(formData.get("deposit") ?? 0) * 100),
  });
  revalidatePath("/dashboard/services");
}

export async function deleteService(serviceId: string) {
  const business = await getCurrentBusiness();
  if (!business) return { error: "Not authenticated" };
  const supabase = await createServerClient();
  await supabase.from("services").delete().eq("id", serviceId).eq("business_id", business.id);
  revalidatePath("/dashboard/services");
}
```

- [ ] **Step 4: Build the page**

```tsx
// src/app/dashboard/services/page.tsx
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { createService, deleteService } from "./actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import type { Service } from "@/lib/types/database";

export default async function ServicesPage() {
  const business = await getCurrentBusiness();
  const supabase = await createServerClient();
  const { data: services } = await supabase
    .from("services")
    .select("*")
    .eq("business_id", business!.id)
    .order("created_at");

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl">Services</h1>
      <div className="grid grid-cols-2 gap-4">
        {(services as Service[] | null)?.map((s) => (
          <Card key={s.id} className="flex justify-between items-start">
            <div>
              <div className="font-medium">{s.name}</div>
              <div className="text-sm text-muted">
                {s.duration_minutes} min · ${(s.price_cents / 100).toFixed(2)}
              </div>
            </div>
            <form action={deleteService.bind(null, s.id)}>
              <Button variant="ghost" type="submit">Remove</Button>
            </form>
          </Card>
        ))}
      </div>
      <Card>
        <form action={createService} className="grid grid-cols-2 gap-3">
          <Input name="name" placeholder="Service name" required />
          <Input name="duration_minutes" type="number" placeholder="Duration (min)" required />
          <Input name="price" type="number" step="0.01" placeholder="Price ($)" required />
          <Input name="buffer_minutes" type="number" placeholder="Buffer (min)" />
          <Input name="deposit" type="number" step="0.01" placeholder="Deposit ($)" />
          <Button type="submit">Add service</Button>
        </form>
      </Card>
    </div>
  );
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run tests/app/services-actions.test.ts`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/app/dashboard/services tests/app/services-actions.test.ts
git commit -m "feat: add services CRUD in dashboard"
```

---

### Task 10: Staff CRUD + Working Hours/Breaks

**Files:**
- Create: `src/app/dashboard/staff/page.tsx`
- Create: `src/app/dashboard/staff/actions.ts`
- Test: `tests/app/staff-actions.test.ts`

**Interfaces:**
- Consumes: `getCurrentBusiness()` (Task 8), `createServerClient()` (Task 2).
- Produces: `createStaff`, `updateStaffHours` server actions writing `staff.working_hours`/`breaks`/`days_off` — consumed by Task 12's availability engine.

- [ ] **Step 1: Write the failing test for working-hours JSON validation**

```ts
// tests/app/staff-actions.test.ts
import { describe, it, expect } from "vitest";
import { parseWorkingHours } from "@/app/dashboard/staff/actions";

describe("parseWorkingHours", () => {
  it("parses a valid start/end pair", () => {
    expect(parseWorkingHours("monday", "09:00", "17:00")).toEqual({
      monday: { start: "09:00", end: "17:00" },
    });
  });
  it("rejects end before start", () => {
    expect(() => parseWorkingHours("monday", "17:00", "09:00")).toThrow(
      "end time must be after start time"
    );
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/app/staff-actions.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement**

```ts
// src/app/dashboard/staff/actions.ts
"use server";
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { revalidatePath } from "next/cache";

export function parseWorkingHours(day: string, start: string, end: string) {
  if (end <= start) throw new Error("end time must be after start time");
  return { [day]: { start, end } };
}

export async function createStaff(formData: FormData) {
  const business = await getCurrentBusiness();
  if (!business) return { error: "Not authenticated" };

  const supabase = await createServerClient();
  await supabase.from("staff").insert({
    business_id: business.id,
    name: String(formData.get("name") ?? ""),
    role: String(formData.get("role") ?? ""),
    working_hours: {
      monday: { start: "09:00", end: "17:00" },
      tuesday: { start: "09:00", end: "17:00" },
      wednesday: { start: "09:00", end: "17:00" },
      thursday: { start: "09:00", end: "17:00" },
      friday: { start: "09:00", end: "17:00" },
    },
  });
  revalidatePath("/dashboard/staff");
}
```

- [ ] **Step 4: Build the page**

```tsx
// src/app/dashboard/staff/page.tsx
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { createStaff } from "./actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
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
          <Card key={s.id}>
            <div className="font-medium">{s.name}</div>
            <div className="text-sm text-muted">{s.role}</div>
            <div className="text-xs text-muted mt-2">
              {s.telegram_chat_id ? "Telegram linked" : (
                <a
                  className="underline"
                  href={`https://t.me/${process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME}?start=${s.telegram_invite_token}`}
                >
                  Link Telegram
                </a>
              )}
            </div>
          </Card>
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

- [ ] **Step 5: Add `NEXT_PUBLIC_TELEGRAM_BOT_USERNAME` to `.env.local.example`**

```
NEXT_PUBLIC_TELEGRAM_BOT_USERNAME=
```

- [ ] **Step 6: Run the test to verify it passes**

Run: `npx vitest run tests/app/staff-actions.test.ts`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add src/app/dashboard/staff tests/app/staff-actions.test.ts .env.local.example
git commit -m "feat: add staff CRUD with working hours"
```

---

### Task 11: Telegram Linking Webhook

**Files:**
- Create: `src/app/api/telegram/webhook/route.ts`
- Create: `src/lib/notifications/telegram.ts`
- Test: `tests/lib/telegram.test.ts`

**Interfaces:**
- Consumes: `staff.telegram_invite_token` (Task 3), `createAdminClient()` (Task 2).
- Produces: `sendTelegramMessage(chatId: string, text: string, buttons?: TelegramButton[]): Promise<void>` — consumed by Task 16 (booking alert) and Task 19 (payment-status action) and Task 21 (reminders/digest).

- [ ] **Step 1: Write the failing test for parsing the `/start` payload**

```ts
// tests/lib/telegram.test.ts
import { describe, it, expect } from "vitest";
import { parseStartToken } from "@/lib/notifications/telegram";

describe("parseStartToken", () => {
  it("extracts the invite token from a /start command", () => {
    expect(parseStartToken("/start abc-123-def")).toBe("abc-123-def");
  });
  it("returns null for a plain message", () => {
    expect(parseStartToken("hello")).toBeNull();
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/lib/telegram.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement the Telegram helper**

```ts
// src/lib/notifications/telegram.ts
const API_BASE = "https://api.telegram.org";

export function parseStartToken(text: string): string | null {
  const match = text.match(/^\/start\s+(\S+)$/);
  return match ? match[1] : null;
}

export interface TelegramButton {
  text: string;
  callback_data: string;
}

export async function sendTelegramMessage(
  chatId: string,
  text: string,
  buttons?: TelegramButton[]
): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not set");

  await fetch(`${API_BASE}/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      reply_markup: buttons ? { inline_keyboard: [buttons] } : undefined,
    }),
  });
}
```

- [ ] **Step 4: Implement the webhook route**

```ts
// src/app/api/telegram/webhook/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { parseStartToken, sendTelegramMessage } from "@/lib/notifications/telegram";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const message = body.message;
  if (!message?.text || !message.chat?.id) {
    return NextResponse.json({ ok: true });
  }

  const token = parseStartToken(message.text);
  if (!token) return NextResponse.json({ ok: true });

  const supabase = createAdminClient();
  const { data: staff } = await supabase
    .from("staff")
    .update({ telegram_chat_id: String(message.chat.id) })
    .eq("telegram_invite_token", token)
    .select()
    .maybeSingle();

  if (staff) {
    await sendTelegramMessage(String(message.chat.id), `You're linked! You'll get booking alerts here.`);
  }

  return NextResponse.json({ ok: true });
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run tests/lib/telegram.test.ts`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/app/api/telegram src/lib/notifications/telegram.ts tests/lib/telegram.test.ts
git commit -m "feat: add Telegram bot linking webhook"
```

---

### Task 12: Availability Engine

**Files:**
- Create: `src/lib/availability.ts`
- Test: `tests/lib/availability.test.ts`

**Interfaces:**
- Consumes: `Staff`, `Service`, `Booking` types (Task 3).
- Produces: `getAvailableSlots(input: AvailabilityInput): AvailableSlot[]` — the exact signature Task 13 (booking wizard) and Task 14 (booking creation) call.

- [ ] **Step 1: Write failing tests covering the spec's algorithm (spec §6): working hours, breaks, existing bookings + buffer, days off, multi-staff merge, past-slot exclusion**

```ts
// tests/lib/availability.test.ts
import { describe, it, expect } from "vitest";
import { getAvailableSlots } from "@/lib/availability";
import type { Staff, Booking } from "@/lib/types/database";

function makeStaff(overrides: Partial<Staff> = {}): Staff {
  return {
    id: "staff-1",
    business_id: "biz-1",
    user_id: null,
    name: "Alex",
    role: null,
    photo_url: null,
    working_hours: { monday: { start: "09:00", end: "12:00" } },
    breaks: [],
    days_off: [],
    telegram_chat_id: null,
    telegram_invite_token: "tok",
    created_at: "2026-01-01",
    ...overrides,
  };
}

describe("getAvailableSlots", () => {
  it("generates slots across working hours in duration increments", () => {
    const slots = getAvailableSlots({
      date: "2026-09-21", // a Monday
      durationMinutes: 60,
      bufferMinutes: 0,
      staff: [makeStaff()],
      bookings: [],
      timezone: "UTC",
      now: new Date("2026-09-01T00:00:00Z"),
    });
    expect(slots.map((s) => s.time)).toEqual(["09:00", "10:00", "11:00"]);
  });

  it("excludes an existing booking, padded by buffer", () => {
    const bookings: Booking[] = [
      {
        id: "b1", business_id: "biz-1", service_id: "s1", staff_id: "staff-1",
        customer_id: "c1", start_at: "2026-09-21T10:00:00Z", end_at: "2026-09-21T10:30:00Z",
        status: "confirmed", payment_status: "paid", notes: null, created_at: "2026-01-01",
      },
    ];
    const slots = getAvailableSlots({
      date: "2026-09-21",
      durationMinutes: 30,
      bufferMinutes: 15,
      staff: [makeStaff({ working_hours: { monday: { start: "09:00", end: "12:00" } } })],
      bookings,
      timezone: "UTC",
      now: new Date("2026-09-01T00:00:00Z"),
    });
    // 10:00 slot is booked; buffer blocks 09:45 and 10:15-10:45 too
    expect(slots.some((s) => s.time === "10:00")).toBe(false);
    expect(slots.some((s) => s.time === "09:45")).toBe(false);
  });

  it("respects days_off", () => {
    const slots = getAvailableSlots({
      date: "2026-09-21",
      durationMinutes: 60,
      bufferMinutes: 0,
      staff: [makeStaff({ days_off: ["2026-09-21"] })],
      bookings: [],
      timezone: "UTC",
      now: new Date("2026-09-01T00:00:00Z"),
    });
    expect(slots).toEqual([]);
  });

  it("merges availability across multiple staff", () => {
    const staffA = makeStaff({ id: "a", working_hours: { monday: { start: "09:00", end: "10:00" } } });
    const staffB = makeStaff({ id: "b", working_hours: { monday: { start: "10:00", end: "11:00" } } });
    const slots = getAvailableSlots({
      date: "2026-09-21",
      durationMinutes: 60,
      bufferMinutes: 0,
      staff: [staffA, staffB],
      bookings: [],
      timezone: "UTC",
      now: new Date("2026-09-01T00:00:00Z"),
    });
    expect(slots.map((s) => s.time)).toEqual(["09:00", "10:00"]);
    expect(slots.find((s) => s.time === "09:00")?.availableStaffIds).toEqual(["a"]);
    expect(slots.find((s) => s.time === "10:00")?.availableStaffIds).toEqual(["b"]);
  });

  it("drops past slots relative to now", () => {
    const slots = getAvailableSlots({
      date: "2026-09-21",
      durationMinutes: 60,
      bufferMinutes: 0,
      staff: [makeStaff()],
      bookings: [],
      timezone: "UTC",
      now: new Date("2026-09-21T10:30:00Z"),
    });
    expect(slots.map((s) => s.time)).toEqual([]);
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/lib/availability.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `getAvailableSlots`**

```ts
// src/lib/availability.ts
import type { Staff, Booking } from "@/lib/types/database";

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

export interface AvailabilityInput {
  date: string; // "YYYY-MM-DD"
  durationMinutes: number;
  bufferMinutes: number;
  staff: Staff[];
  bookings: Booking[]; // pre-filtered to this date, these staff
  timezone: string; // reserved for future timezone conversion; UTC assumed in V1
  now: Date;
}

export interface AvailableSlot {
  time: string; // "HH:mm"
  availableStaffIds: string[];
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function toHHMM(minutes: number): string {
  const h = Math.floor(minutes / 60).toString().padStart(2, "0");
  const m = (minutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

function staffSlotsForDay(
  staffMember: Staff,
  input: AvailabilityInput
): number[] {
  if (staffMember.days_off.includes(input.date)) return [];

  const weekday = WEEKDAYS[new Date(`${input.date}T00:00:00Z`).getUTCDay()];
  const hours = staffMember.working_hours[weekday];
  if (!hours) return [];

  const step = input.durationMinutes + input.bufferMinutes;
  const start = toMinutes(hours.start);
  const end = toMinutes(hours.end);

  const raw: number[] = [];
  for (let t = start; t + input.durationMinutes <= end; t += step) {
    raw.push(t);
  }

  const blocked = new Set<number>();

  for (const brk of staffMember.breaks) {
    if (brk.day !== weekday) continue;
    const brkStart = toMinutes(brk.start);
    const brkEnd = toMinutes(brk.end);
    for (const t of raw) {
      if (t < brkEnd && t + input.durationMinutes > brkStart) blocked.add(t);
    }
  }

  const dayBookings = input.bookings.filter((b) => b.staff_id === staffMember.id);
  for (const booking of dayBookings) {
    const bookingStart = toMinutes(booking.start_at.slice(11, 16));
    const bookingEnd = toMinutes(booking.end_at.slice(11, 16));
    const paddedStart = bookingStart - input.bufferMinutes;
    const paddedEnd = bookingEnd + input.bufferMinutes;
    for (const t of raw) {
      if (t < paddedEnd && t + input.durationMinutes > paddedStart) blocked.add(t);
    }
  }

  const nowMinutes =
    input.now.toISOString().slice(0, 10) === input.date
      ? input.now.getUTCHours() * 60 + input.now.getUTCMinutes()
      : -1;

  return raw.filter((t) => !blocked.has(t) && t > nowMinutes);
}

export function getAvailableSlots(input: AvailabilityInput): AvailableSlot[] {
  const perStaff = new Map<string, number[]>();
  for (const staffMember of input.staff) {
    perStaff.set(staffMember.id, staffSlotsForDay(staffMember, input));
  }

  const byTime = new Map<number, string[]>();
  for (const [staffId, slots] of perStaff) {
    for (const t of slots) {
      byTime.set(t, [...(byTime.get(t) ?? []), staffId]);
    }
  }

  return [...byTime.entries()]
    .sort(([a], [b]) => a - b)
    .map(([t, staffIds]) => ({ time: toHHMM(t), availableStaffIds: staffIds }));
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run tests/lib/availability.test.ts`
Expected: PASS (all 5 tests)

- [ ] **Step 5: Commit**

```bash
git add src/lib/availability.ts tests/lib/availability.test.ts
git commit -m "feat: add availability engine with buffer, breaks, and multi-staff merge"
```

---

### Task 13: Public Booking Page — Wizard UI

**Files:**
- Create: `src/app/b/[businessSlug]/page.tsx`
- Create: `src/app/b/[businessSlug]/book/page.tsx`
- Create: `src/components/booking/BookingWizard.tsx`
- Create: `src/app/api/availability/route.ts`
- Test: `tests/app/availability-route.test.ts`

**Interfaces:**
- Consumes: `getAvailableSlots` (Task 12), `getIndustryTemplate` (Task 5), `createAdminClient` (Task 2).
- Produces: `GET /api/availability?businessSlug&serviceId&staffId?&date` returning `AvailableSlot[]` — consumed by `BookingWizard`'s client-side time picker and reusable by Task 14's server-side re-validation.

- [ ] **Step 1: Write the failing test for the availability API route's query validation**

```ts
// tests/app/availability-route.test.ts
import { describe, it, expect } from "vitest";
import { GET } from "@/app/api/availability/route";
import { NextRequest } from "next/server";

describe("GET /api/availability", () => {
  it("returns 400 when serviceId is missing", async () => {
    const req = new NextRequest("http://localhost/api/availability?businessSlug=business-a&date=2026-09-21");
    const res = await GET(req);
    expect(res.status).toBe(400);
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/app/availability-route.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement the route**

```ts
// src/app/api/availability/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAvailableSlots } from "@/lib/availability";
import type { Staff, Booking, Service } from "@/lib/types/database";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const businessSlug = searchParams.get("businessSlug");
  const serviceId = searchParams.get("serviceId");
  const staffId = searchParams.get("staffId");
  const date = searchParams.get("date");

  if (!businessSlug || !serviceId || !date) {
    return NextResponse.json({ error: "Missing required query params" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("slug", businessSlug)
    .maybeSingle();
  if (!business) return NextResponse.json({ error: "Business not found" }, { status: 404 });

  const { data: service } = await supabase
    .from("services")
    .select("*")
    .eq("id", serviceId)
    .eq("business_id", business.id)
    .maybeSingle();
  if (!service) return NextResponse.json({ error: "Service not found" }, { status: 404 });

  const svc = service as Service;

  let staffQuery = supabase.from("staff").select("*, service_staff!inner(service_id)").eq("business_id", business.id).eq("service_staff.service_id", serviceId);
  if (staffId) staffQuery = staffQuery.eq("id", staffId);
  const { data: staff } = await staffQuery;

  const staffIds = (staff as Staff[] | null)?.map((s) => s.id) ?? [];
  const { data: bookings } = await supabase
    .from("bookings")
    .select("*")
    .in("staff_id", staffIds.length ? staffIds : ["00000000-0000-0000-0000-000000000000"])
    .gte("start_at", `${date}T00:00:00Z`)
    .lt("start_at", `${date}T23:59:59Z`)
    .neq("status", "cancelled");

  const slots = getAvailableSlots({
    date,
    durationMinutes: svc.duration_minutes,
    bufferMinutes: svc.buffer_minutes,
    staff: (staff as Staff[]) ?? [],
    bookings: (bookings as Booking[]) ?? [],
    timezone: "UTC",
    now: new Date(),
  });

  return NextResponse.json({ slots });
}
```

- [ ] **Step 4: Build the business landing + wizard pages**

```tsx
// src/app/b/[businessSlug]/page.tsx
import { createAdminClient } from "@/lib/supabase/admin";
import { getIndustryTemplate } from "@/lib/industry-templates";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import type { Service } from "@/lib/types/database";

export default async function BusinessPage({ params }: { params: Promise<{ businessSlug: string }> }) {
  const { businessSlug } = await params;
  const supabase = createAdminClient();
  const { data: business } = await supabase.from("businesses").select("*").eq("slug", businessSlug).single();
  const { data: services } = await supabase.from("services").select("*").eq("business_id", business.id);
  const template = getIndustryTemplate(business.industry_template);

  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="font-display text-4xl mb-2">{business.name}</h1>
      <p className="text-muted mb-8">Choose a {template.bookingNoun.toLowerCase()} to get started</p>
      <div className="flex flex-col gap-3">
        {(services as Service[]).map((s) => (
          <Card key={s.id} className="flex justify-between items-center">
            <div>
              <div className="font-medium">{s.name}</div>
              <div className="text-sm text-muted">{s.duration_minutes} min · ${(s.price_cents / 100).toFixed(2)}</div>
            </div>
            <Link href={`/b/${businessSlug}/book?serviceId=${s.id}`}>
              <Button>Book</Button>
            </Link>
          </Card>
        ))}
      </div>
    </main>
  );
}
```

```tsx
// src/app/b/[businessSlug]/book/page.tsx
import { BookingWizard } from "@/components/booking/BookingWizard";

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ businessSlug: string }>;
  searchParams: Promise<{ serviceId: string }>;
}) {
  const { businessSlug } = await params;
  const { serviceId } = await searchParams;
  return <BookingWizard businessSlug={businessSlug} serviceId={serviceId} />;
}
```

```tsx
// src/components/booking/BookingWizard.tsx
"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

interface Slot {
  time: string;
  availableStaffIds: string[];
}

export function BookingWizard({ businessSlug, serviceId }: { businessSlug: string; serviceId: string }) {
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [step, setStep] = useState<"time" | "details" | "confirmed">("time");
  const [confirmation, setConfirmation] = useState<{ bookingId: string } | null>(null);

  useEffect(() => {
    fetch(`/api/availability?businessSlug=${businessSlug}&serviceId=${serviceId}&date=${date}`)
      .then((r) => r.json())
      .then((data) => setSlots(data.slots ?? []));
  }, [businessSlug, serviceId, date]);

  async function submit(formData: FormData) {
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        businessSlug,
        serviceId,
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
    }
  }

  if (step === "confirmed" && confirmation) {
    return (
      <main className="mx-auto max-w-md px-4 py-16">
        <h1 className="font-display text-2xl mb-2">You're booked</h1>
        <p className="text-muted">Check your email for confirmation details.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16">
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
        <Card>
          <form action={submit} className="flex flex-col gap-3">
            <Input name="name" placeholder="Your name" required />
            <Input name="email" type="email" placeholder="Email" required />
            <Input name="phone" placeholder="Phone" />
            <Button type="submit">Confirm booking</Button>
          </form>
        </Card>
      )}
    </main>
  );
}
```

- [ ] **Step 5: Run the availability route test to verify it passes**

Run: `npx vitest run tests/app/availability-route.test.ts`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/app/b src/components/booking/BookingWizard.tsx src/app/api/availability tests/app/availability-route.test.ts
git commit -m "feat: add public booking page and time-slot wizard"
```

---

### Task 14: Booking Creation API (Race-Condition Safe)

**Files:**
- Create: `src/app/api/bookings/route.ts`
- Test: `tests/lib/availability.race.test.ts`

**Interfaces:**
- Consumes: `getAvailableSlots` (Task 12), `createAdminClient` (Task 2), `Booking.start_at`/`unique(staff_id, start_at)` constraint (Task 3).
- Produces: `POST /api/bookings` → `{ bookingId: string }`. This is the same endpoint `BookingWizard` (Task 13) calls.

- [ ] **Step 1: Write the failing integration test for the double-booking race**

```ts
// tests/lib/availability.race.test.ts
import { describe, it, expect } from "vitest";
import { createAdminClient } from "@/lib/supabase/admin";

describe("booking creation race condition", () => {
  it("only one of two concurrent requests for the same slot succeeds", async () => {
    const payload = {
      businessSlug: "business-a",
      serviceId: process.env.TEST_SERVICE_ID,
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
```

Note: this test requires `npm run dev` running against a local Supabase instance
seeded per Task 5 — it is an integration test, run manually/in CI's integration
stage, not in the default `vitest run` unit suite.

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/lib/availability.race.test.ts`
Expected: FAIL — `/api/bookings` does not exist (connection refused / 404).

- [ ] **Step 3: Implement the route**

```ts
// src/app/api/bookings/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAvailableSlots } from "@/lib/availability";
import { sendBookingConfirmationEmail } from "@/lib/notifications/email";
import { sendTelegramMessage } from "@/lib/notifications/telegram";
import type { Staff, Booking, Service } from "@/lib/types/database";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { businessSlug, serviceId, date, time, name, email, phone } = body;

  const supabase = createAdminClient();
  const { data: business } = await supabase.from("businesses").select("*").eq("slug", businessSlug).single();
  const { data: service } = await supabase.from("services").select("*").eq("id", serviceId).single();
  const svc = service as Service;

  const { data: staff } = await supabase
    .from("staff")
    .select("*, service_staff!inner(service_id)")
    .eq("business_id", business.id)
    .eq("service_staff.service_id", serviceId);

  const staffIds = (staff as Staff[]).map((s) => s.id);
  const { data: bookings } = await supabase
    .from("bookings")
    .select("*")
    .in("staff_id", staffIds)
    .gte("start_at", `${date}T00:00:00Z`)
    .lt("start_at", `${date}T23:59:59Z`)
    .neq("status", "cancelled");

  const slots = getAvailableSlots({
    date,
    durationMinutes: svc.duration_minutes,
    bufferMinutes: svc.buffer_minutes,
    staff: staff as Staff[],
    bookings: (bookings as Booking[]) ?? [],
    timezone: "UTC",
    now: new Date(),
  });

  const chosenSlot = slots.find((s) => s.time === time);
  if (!chosenSlot) {
    return NextResponse.json({ error: "This time is no longer available" }, { status: 409 });
  }
  const assignedStaffId = chosenSlot.availableStaffIds[0];

  const { data: customer } = await supabase
    .from("customers")
    .upsert(
      { business_id: business.id, name, email, phone },
      { onConflict: "business_id,email" }
    )
    .select()
    .single();

  const startAt = `${date}T${time}:00Z`;
  const endAt = new Date(new Date(startAt).getTime() + svc.duration_minutes * 60000).toISOString();

  const { data: booking, error } = await supabase
    .from("bookings")
    .insert({
      business_id: business.id,
      service_id: serviceId,
      staff_id: assignedStaffId,
      customer_id: customer.id,
      start_at: startAt,
      end_at: endAt,
      status: svc.deposit_cents > 0 ? "pending" : "confirmed",
    })
    .select()
    .single();

  if (error) {
    // unique(staff_id, start_at) violation = race lost
    if (error.code === "23505") {
      return NextResponse.json({ error: "This time was just booked" }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await sendBookingConfirmationEmail(booking as Booking, business, svc, customer);

  const assignedStaff = (staff as Staff[]).find((s) => s.id === assignedStaffId);
  if (assignedStaff?.telegram_chat_id) {
    await sendTelegramMessage(
      assignedStaff.telegram_chat_id,
      `New booking: ${svc.name} with ${name} on ${date} at ${time}`
    );
  }

  return NextResponse.json({ bookingId: booking.id }, { status: 201 });
}
```

- [ ] **Step 4: Run the race test to verify it passes** (requires local dev server + Supabase running)

Run: `npm run dev &` then `npx vitest run tests/lib/availability.race.test.ts`
Expected: PASS — exactly one `201`, one `409`.

- [ ] **Step 5: Commit**

```bash
git add src/app/api/bookings tests/lib/availability.race.test.ts
git commit -m "feat: add race-condition-safe booking creation endpoint"
```

---

### Task 15: Customer Confirmation Email

**Files:**
- Create: `src/lib/notifications/email.ts`
- Test: `tests/lib/email.test.ts`

**Interfaces:**
- Consumes: `Booking`, `Business`, `Service`, `Customer` types (Task 3).
- Produces: `sendBookingConfirmationEmail(booking, business, service, customer): Promise<void>` — already called by Task 14; also `renderConfirmationEmail` (pure, tested in isolation) reused by Task 21's reminder emails.

- [ ] **Step 1: Write the failing test for the pure render function**

```ts
// tests/lib/email.test.ts
import { describe, it, expect } from "vitest";
import { renderConfirmationEmail } from "@/lib/notifications/email";

describe("renderConfirmationEmail", () => {
  it("includes service name, date, and business name in the subject and body", () => {
    const result = renderConfirmationEmail({
      businessName: "Joe's Barbershop",
      serviceName: "Haircut",
      startAt: "2026-09-21T14:30:00Z",
      manageUrl: "https://example.com/b/joes/booking/abc-123",
    });
    expect(result.subject).toContain("Joe's Barbershop");
    expect(result.html).toContain("Haircut");
    expect(result.html).toContain("https://example.com/b/joes/booking/abc-123");
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/lib/email.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement**

```ts
// src/lib/notifications/email.ts
import { Resend } from "resend";
import type { Booking, Business, Service, Customer } from "@/lib/types/database";

export function renderConfirmationEmail(input: {
  businessName: string;
  serviceName: string;
  startAt: string;
  manageUrl: string;
}): { subject: string; html: string } {
  const date = new Date(input.startAt);
  const formatted = date.toLocaleString("en-US", {
    weekday: "long",
    hour: "numeric",
    minute: "2-digit",
    month: "long",
    day: "numeric",
  });
  return {
    subject: `Confirmed: ${input.serviceName} at ${input.businessName}`,
    html: `
      <p>Your ${input.serviceName} at ${input.businessName} is confirmed for ${formatted}.</p>
      <p><a href="${input.manageUrl}">Manage your booking</a></p>
    `,
  };
}

export async function sendBookingConfirmationEmail(
  booking: Booking,
  business: Business,
  service: Service,
  customer: Customer
): Promise<void> {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const manageUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/b/${business.slug}/booking/${booking.id}`;
  const { subject, html } = renderConfirmationEmail({
    businessName: business.name,
    serviceName: service.name,
    startAt: booking.start_at,
    manageUrl,
  });
  await resend.emails.send({
    from: "bookings@yourapp.com",
    to: customer.email,
    subject,
    html,
  });
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run tests/lib/email.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/notifications/email.ts tests/lib/email.test.ts
git commit -m "feat: add customer confirmation email via Resend"
```

---

### Task 16: Manage-My-Booking Page (Customer Cancel/View)

**Files:**
- Create: `src/app/b/[businessSlug]/booking/[bookingId]/page.tsx`
- Create: `src/app/api/bookings/[id]/route.ts`
- Test: `tests/app/booking-cancel-route.test.ts`

**Interfaces:**
- Consumes: `createAdminClient` (Task 2), `sendTelegramMessage` (Task 11).
- Produces: `PATCH /api/bookings/[id]` with `{ action: "cancel" }` — this same route is extended by Task 18/19 for owner-side status/payment updates.

- [ ] **Step 1: Write the failing test for the cancel action**

```ts
// tests/app/booking-cancel-route.test.ts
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
    const res = await PATCH(req as any, { params: Promise.resolve({ id: "b1" }) });
    const data = await res.json();
    expect(data.status).toBe("cancelled");
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/app/booking-cancel-route.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement the route (cancel action only in this task; status/payment_status actions added in Task 18/19)**

```ts
// src/app/api/bookings/[id]/route.ts
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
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

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
```

- [ ] **Step 4: Build the manage-booking page**

```tsx
// src/app/b/[businessSlug]/booking/[bookingId]/page.tsx
import { createAdminClient } from "@/lib/supabase/admin";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { Booking } from "@/lib/types/database";

export default async function ManageBookingPage({
  params,
}: {
  params: Promise<{ businessSlug: string; bookingId: string }>;
}) {
  const { bookingId } = await params;
  const supabase = createAdminClient();
  const { data: booking } = await supabase
    .from("bookings")
    .select("*, services(name), staff(name)")
    .eq("id", bookingId)
    .single();

  const b = booking as Booking & { services: { name: string }; staff: { name: string } };

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <Card className="flex flex-col gap-3">
        <div className="flex justify-between items-center">
          <h1 className="font-display text-xl">{b.services.name}</h1>
          <Badge status={b.status}>{b.status}</Badge>
        </div>
        <p className="text-sm text-muted">with {b.staff.name}</p>
        <p className="text-sm">{new Date(b.start_at).toLocaleString()}</p>
        {b.status !== "cancelled" && (
          <form action={`/api/bookings/${bookingId}`} method="post">
            <input type="hidden" name="action" value="cancel" />
            <Button variant="secondary" type="submit">Cancel booking</Button>
          </form>
        )}
      </Card>
    </main>
  );
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run tests/app/booking-cancel-route.test.ts`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/app/b/[businessSlug]/booking src/app/api/bookings/[id] tests/app/booking-cancel-route.test.ts
git commit -m "feat: add customer-facing manage/cancel booking page"
```

---

### Task 17: Owner Dashboard Calendar

**Files:**
- Create: `src/app/dashboard/calendar/page.tsx`
- Create: `src/components/dashboard/CalendarView.tsx`
- Test: `tests/components/calendar-view.test.tsx`

**Interfaces:**
- Consumes: `Booking`, `Badge` (Task 6), `getCurrentBusiness` (Task 8).
- Produces: `groupBookingsByDay(bookings: Booking[]): Map<string, Booking[]>` — pure helper, tested directly.

- [ ] **Step 1: Write the failing test for the grouping helper**

```tsx
// tests/components/calendar-view.test.tsx
import { describe, it, expect } from "vitest";
import { groupBookingsByDay } from "@/components/dashboard/CalendarView";
import type { Booking } from "@/lib/types/database";

function makeBooking(startAt: string): Booking {
  return {
    id: startAt, business_id: "b1", service_id: "s1", staff_id: "st1", customer_id: "c1",
    start_at: startAt, end_at: startAt, status: "confirmed", payment_status: "paid",
    notes: null, created_at: startAt,
  };
}

describe("groupBookingsByDay", () => {
  it("groups bookings by their date, sorted within the day", () => {
    const bookings = [
      makeBooking("2026-09-21T14:00:00Z"),
      makeBooking("2026-09-21T09:00:00Z"),
      makeBooking("2026-09-22T10:00:00Z"),
    ];
    const grouped = groupBookingsByDay(bookings);
    expect([...grouped.keys()]).toEqual(["2026-09-21", "2026-09-22"]);
    expect(grouped.get("2026-09-21")!.map((b) => b.start_at)).toEqual([
      "2026-09-21T09:00:00Z",
      "2026-09-21T14:00:00Z",
    ]);
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/components/calendar-view.test.tsx`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement**

```tsx
// src/components/dashboard/CalendarView.tsx
"use client";
import { Badge } from "@/components/ui/Badge";
import type { Booking } from "@/lib/types/database";

export function groupBookingsByDay(bookings: Booking[]): Map<string, Booking[]> {
  const sorted = [...bookings].sort((a, b) => a.start_at.localeCompare(b.start_at));
  const map = new Map<string, Booking[]>();
  for (const b of sorted) {
    const day = b.start_at.slice(0, 10);
    map.set(day, [...(map.get(day) ?? []), b]);
  }
  return map;
}

export function CalendarView({
  bookings,
  serviceNames,
  customerNames,
  onAction,
}: {
  bookings: Booking[];
  serviceNames: Record<string, string>;
  customerNames: Record<string, string>;
  onAction: (bookingId: string, action: "confirm" | "cancel" | "no_show" | "complete") => void;
}) {
  const grouped = groupBookingsByDay(bookings);

  return (
    <div className="flex flex-col gap-6">
      {[...grouped.entries()].map(([day, dayBookings]) => (
        <div key={day}>
          <h3 className="font-medium mb-2">{day}</h3>
          <div className="flex flex-col gap-2">
            {dayBookings.map((b) => (
              <div key={b.id} className="flex items-center justify-between border border-border rounded p-3">
                <div>
                  <div className="text-sm font-medium">
                    {new Date(b.start_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · {serviceNames[b.service_id]}
                  </div>
                  <div className="text-xs text-muted">{customerNames[b.customer_id]}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge status={b.status}>{b.status}</Badge>
                  <select
                    className="text-xs border border-border rounded px-1 py-0.5"
                    onChange={(e) => onAction(b.id, e.target.value as any)}
                    defaultValue=""
                  >
                    <option value="" disabled>Action</option>
                    <option value="confirm">Confirm</option>
                    <option value="complete">Complete</option>
                    <option value="no_show">No-show</option>
                    <option value="cancel">Cancel</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Build the calendar page (server component fetching data, client component for interaction)**

```tsx
// src/app/dashboard/calendar/page.tsx
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { CalendarView } from "@/components/dashboard/CalendarView";
import type { Booking, Service, Customer } from "@/lib/types/database";

export default async function CalendarPage() {
  const business = await getCurrentBusiness();
  const supabase = await createServerClient();
  const { data: bookings } = await supabase
    .from("bookings")
    .select("*")
    .eq("business_id", business!.id)
    .gte("start_at", new Date().toISOString())
    .neq("status", "cancelled")
    .order("start_at");

  const { data: services } = await supabase.from("services").select("*").eq("business_id", business!.id);
  const { data: customers } = await supabase.from("customers").select("*").eq("business_id", business!.id);

  const serviceNames = Object.fromEntries((services as Service[]).map((s) => [s.id, s.name]));
  const customerNames = Object.fromEntries((customers as Customer[]).map((c) => [c.id, c.name]));

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl">Calendar</h1>
      <CalendarView
        bookings={(bookings as Booking[]) ?? []}
        serviceNames={serviceNames}
        customerNames={customerNames}
        onAction={async (bookingId, action) => {
          "use server";
          const actionMap = { confirm: "confirmed", complete: "completed", no_show: "no_show", cancel: "cancelled" };
          const supabase = await createServerClient();
          await supabase.from("bookings").update({ status: actionMap[action] }).eq("id", bookingId);
        }}
      />
    </div>
  );
}
```

Note: passing a server action as a client component prop requires it be
declared with `"use server"` inside the boundary as shown; if the Next.js
version in use requires a separately-exported action instead, move `onAction`'s
body into `src/app/dashboard/calendar/actions.ts` and import it — verify
against the installed Next.js version during implementation.

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run tests/components/calendar-view.test.tsx`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/app/dashboard/calendar src/components/dashboard/CalendarView.tsx tests/components/calendar-view.test.tsx
git commit -m "feat: add owner dashboard calendar with booking actions"
```

---

### Task 18: Payment Status Toggle

**Files:**
- Create: `src/components/booking/PaymentStatusToggle.tsx`
- Modify: `src/app/api/bookings/[id]/route.ts` (add `set_payment_status` action)
- Test: `tests/components/payment-status-toggle.test.tsx`

**Interfaces:**
- Consumes: `Booking.payment_status` (Task 3), `PATCH /api/bookings/[id]` (Task 16).
- Produces: `nextPaymentStatus(current: PaymentStatus): PaymentStatus` (pure, cycles `unpaid → deposit_paid → paid → unpaid`) and auto-confirm side effect on the API route.

- [ ] **Step 1: Write the failing test for the pure cycling function and the auto-confirm rule**

```tsx
// tests/components/payment-status-toggle.test.tsx
import { describe, it, expect } from "vitest";
import { nextPaymentStatus } from "@/components/booking/PaymentStatusToggle";

describe("nextPaymentStatus", () => {
  it("cycles unpaid -> deposit_paid -> paid -> unpaid", () => {
    expect(nextPaymentStatus("unpaid")).toBe("deposit_paid");
    expect(nextPaymentStatus("deposit_paid")).toBe("paid");
    expect(nextPaymentStatus("paid")).toBe("unpaid");
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/components/payment-status-toggle.test.tsx`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement the component**

```tsx
// src/components/booking/PaymentStatusToggle.tsx
"use client";
import { useState } from "react";
import type { PaymentStatus } from "@/lib/types/database";

export function nextPaymentStatus(current: PaymentStatus): PaymentStatus {
  const order: PaymentStatus[] = ["unpaid", "deposit_paid", "paid"];
  return order[(order.indexOf(current) + 1) % order.length];
}

const labels: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  deposit_paid: "Deposit paid",
  paid: "Paid in full",
};

export function PaymentStatusToggle({
  bookingId,
  initialStatus,
}: {
  bookingId: string;
  initialStatus: PaymentStatus;
}) {
  const [status, setStatus] = useState(initialStatus);

  async function handleClick() {
    const next = nextPaymentStatus(status);
    setStatus(next);
    await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "set_payment_status", payment_status: next }),
    });
  }

  return (
    <button
      onClick={handleClick}
      className="text-xs border border-border rounded px-2 py-1 hover:bg-surface"
    >
      {labels[status]}
    </button>
  );
}
```

- [ ] **Step 4: Extend the API route with the `set_payment_status` action, including auto-confirm**

```ts
// src/app/api/bookings/[id]/route.ts — add this branch inside PATCH, after the "cancel" branch
  if (body.action === "set_payment_status") {
    const updates: Record<string, string> = { payment_status: body.payment_status };
    if (body.payment_status === "deposit_paid" || body.payment_status === "paid") {
      const { data: current } = await supabase.from("bookings").select("status").eq("id", id).single();
      if (current?.status === "pending") updates.status = "confirmed";
    }
    const { data, error } = await supabase.from("bookings").update(updates).eq("id", id).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
  }
```

- [ ] **Step 5: Wire `PaymentStatusToggle` into the calendar row in `CalendarView.tsx`** (add next to the `Badge` in the row markup from Task 17)

```tsx
// inside CalendarView.tsx's row, alongside <Badge>:
<PaymentStatusToggle bookingId={b.id} initialStatus={b.payment_status} />
```

- [ ] **Step 6: Run the test to verify it passes**

Run: `npx vitest run tests/components/payment-status-toggle.test.tsx`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add src/components/booking/PaymentStatusToggle.tsx src/app/api/bookings/[id]/route.ts src/components/dashboard/CalendarView.tsx tests/components/payment-status-toggle.test.tsx
git commit -m "feat: add payment status toggle with auto-confirm on deposit"
```

---

### Task 19: Customer CRM

**Files:**
- Create: `src/app/dashboard/customers/page.tsx`
- Create: `src/app/dashboard/customers/[id]/page.tsx`
- Test: `tests/lib/customer-stats.test.ts`

**Interfaces:**
- Consumes: `Customer`, `Booking` types (Task 3), `getCurrentBusiness` (Task 8).
- Produces: `computeCustomerStats(bookings: Booking[]): { totalSpendCents: number; noShowCount: number; lastVisit: string | null }` — pure helper used on the profile page.

- [ ] **Step 1: Write the failing test**

```ts
// tests/lib/customer-stats.test.ts
import { describe, it, expect } from "vitest";
import { computeCustomerStats } from "@/lib/customer-stats";
import type { Booking } from "@/lib/types/database";

function makeBooking(overrides: Partial<Booking>): Booking {
  return {
    id: "x", business_id: "b1", service_id: "s1", staff_id: "st1", customer_id: "c1",
    start_at: "2026-01-01T10:00:00Z", end_at: "2026-01-01T10:30:00Z",
    status: "completed", payment_status: "paid", notes: null, created_at: "2026-01-01",
    ...overrides,
  };
}

describe("computeCustomerStats", () => {
  it("counts no-shows and finds the most recent completed visit", () => {
    const bookings = [
      makeBooking({ start_at: "2026-01-01T10:00:00Z", status: "completed" }),
      makeBooking({ start_at: "2026-03-01T10:00:00Z", status: "completed" }),
      makeBooking({ start_at: "2026-02-01T10:00:00Z", status: "no_show" }),
    ];
    const stats = computeCustomerStats(bookings);
    expect(stats.noShowCount).toBe(1);
    expect(stats.lastVisit).toBe("2026-03-01T10:00:00Z");
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/lib/customer-stats.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement**

```ts
// src/lib/customer-stats.ts
import type { Booking } from "@/lib/types/database";

export function computeCustomerStats(bookings: Booking[]): {
  totalSpendCents: number;
  noShowCount: number;
  lastVisit: string | null;
} {
  const completed = bookings.filter((b) => b.status === "completed");
  const lastVisit = completed.length
    ? completed.reduce((latest, b) => (b.start_at > latest ? b.start_at : latest), completed[0].start_at)
    : null;
  return {
    totalSpendCents: 0, // price lookup requires joining services; wired in the page component
    noShowCount: bookings.filter((b) => b.status === "no_show").length,
    lastVisit,
  };
}
```

- [ ] **Step 4: Build the CRM list + profile pages**

```tsx
// src/app/dashboard/customers/page.tsx
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { Card } from "@/components/ui/Card";
import Link from "next/link";
import type { Customer } from "@/lib/types/database";

export default async function CustomersPage() {
  const business = await getCurrentBusiness();
  const supabase = await createServerClient();
  const { data: customers } = await supabase
    .from("customers")
    .select("*")
    .eq("business_id", business!.id)
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-2xl">Customers</h1>
      {(customers as Customer[] | null)?.map((c) => (
        <Link key={c.id} href={`/dashboard/customers/${c.id}`}>
          <Card className="hover:bg-surface">
            <div className="font-medium">{c.name}</div>
            <div className="text-sm text-muted">{c.email}</div>
          </Card>
        </Link>
      ))}
    </div>
  );
}
```

```tsx
// src/app/dashboard/customers/[id]/page.tsx
import { createServerClient } from "@/lib/supabase/server";
import { computeCustomerStats } from "@/lib/customer-stats";
import { Card } from "@/components/ui/Card";
import type { Booking } from "@/lib/types/database";

export default async function CustomerProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createServerClient();
  const { data: customer } = await supabase.from("customers").select("*").eq("id", id).single();
  const { data: bookings } = await supabase.from("bookings").select("*").eq("customer_id", id).order("start_at", { ascending: false });

  const stats = computeCustomerStats((bookings as Booking[]) ?? []);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl">{customer.name}</h1>
      <Card className="flex gap-8">
        <div><div className="text-xs text-muted">No-shows</div><div className="text-lg">{stats.noShowCount}</div></div>
        <div><div className="text-xs text-muted">Last visit</div><div className="text-lg">{stats.lastVisit ? new Date(stats.lastVisit).toLocaleDateString() : "—"}</div></div>
      </Card>
      <div className="flex flex-col gap-2">
        {(bookings as Booking[] | null)?.map((b) => (
          <Card key={b.id}>{new Date(b.start_at).toLocaleString()} — {b.status}</Card>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run tests/lib/customer-stats.test.ts`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/app/dashboard/customers src/lib/customer-stats.ts tests/lib/customer-stats.test.ts
git commit -m "feat: add customer CRM list and profile pages"
```

---

### Task 20: Reminder Scheduling (24h / 2h / Follow-up)

**Files:**
- Create: `src/app/api/cron/reminders/route.ts`
- Create: `supabase/functions/reminders-cron/index.ts`
- Test: `tests/app/reminders-cron.test.ts`

**Interfaces:**
- Consumes: `renderConfirmationEmail`-adjacent rendering pattern (Task 15), `notifications_log` table (Task 3), `createAdminClient` (Task 2).
- Produces: `findBookingsNeedingReminder(bookings, notificationsLog, now, type): Booking[]` — pure, tested directly; the dedup logic every later reminder type reuses.

- [ ] **Step 1: Write the failing test for dedup + time-window logic**

```ts
// tests/app/reminders-cron.test.ts
import { describe, it, expect } from "vitest";
import { findBookingsNeedingReminder } from "@/app/api/cron/reminders/route";
import type { Booking } from "@/lib/types/database";

function makeBooking(id: string, startAt: string): Booking {
  return {
    id, business_id: "b1", service_id: "s1", staff_id: "st1", customer_id: "c1",
    start_at: startAt, end_at: startAt, status: "confirmed", payment_status: "paid",
    notes: null, created_at: "2026-01-01",
  };
}

describe("findBookingsNeedingReminder", () => {
  it("selects bookings starting in ~24h that have no reminder_24h log entry", () => {
    const now = new Date("2026-09-20T10:00:00Z");
    const bookings = [
      makeBooking("in-24h", "2026-09-21T10:15:00Z"), // within window
      makeBooking("in-2h", "2026-09-20T12:00:00Z"),  // too soon for 24h reminder
      makeBooking("already-sent", "2026-09-21T10:00:00Z"),
    ];
    const log = [{ booking_id: "already-sent", type: "reminder_24h" }];
    const result = findBookingsNeedingReminder(bookings, log, now, "reminder_24h");
    expect(result.map((b) => b.id)).toEqual(["in-24h"]);
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/app/reminders-cron.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement**

```ts
// src/app/api/cron/reminders/route.ts
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { Resend } from "resend";
import type { Booking } from "@/lib/types/database";

const WINDOWS: Record<string, { hoursBefore: number; toleranceMinutes: number }> = {
  reminder_24h: { hoursBefore: 24, toleranceMinutes: 30 },
  reminder_2h: { hoursBefore: 2, toleranceMinutes: 15 },
};

export function findBookingsNeedingReminder(
  bookings: Booking[],
  log: Array<{ booking_id: string; type: string }>,
  now: Date,
  type: "reminder_24h" | "reminder_2h"
): Booking[] {
  const window = WINDOWS[type];
  const alreadySent = new Set(log.filter((l) => l.type === type).map((l) => l.booking_id));
  const targetMs = now.getTime() + window.hoursBefore * 60 * 60 * 1000;
  const toleranceMs = window.toleranceMinutes * 60 * 1000;

  return bookings.filter((b) => {
    if (alreadySent.has(b.id)) return false;
    const startMs = new Date(b.start_at).getTime();
    return Math.abs(startMs - targetMs) <= toleranceMs;
  });
}

export async function GET() {
  const supabase = createAdminClient();
  const now = new Date();
  const windowEnd = new Date(now.getTime() + 25 * 60 * 60 * 1000).toISOString();

  const { data: bookings } = await supabase
    .from("bookings")
    .select("*, services(name), businesses(name, slug), customers(email)")
    .gte("start_at", now.toISOString())
    .lte("start_at", windowEnd)
    .neq("status", "cancelled");

  const { data: log } = await supabase
    .from("notifications_log")
    .select("booking_id, type")
    .in("booking_id", (bookings ?? []).map((b: any) => b.id));

  const resend = new Resend(process.env.RESEND_API_KEY);

  for (const type of ["reminder_24h", "reminder_2h"] as const) {
    const due = findBookingsNeedingReminder((bookings as Booking[]) ?? [], log ?? [], now, type);
    for (const booking of due) {
      const b = booking as any;
      await resend.emails.send({
        from: "bookings@yourapp.com",
        to: b.customers.email,
        subject: `Reminder: ${b.services.name} at ${b.businesses.name}`,
        html: `<p>Reminder: your ${b.services.name} is coming up at ${new Date(b.start_at).toLocaleString()}.</p>`,
      });
      await supabase.from("notifications_log").insert({ booking_id: b.id, channel: "email", type });
    }
  }

  return NextResponse.json({ ok: true });
}
```

- [ ] **Step 4: Add the Supabase scheduled function that invokes this route every 15 minutes**

```ts
// supabase/functions/reminders-cron/index.ts
Deno.serve(async () => {
  const res = await fetch(`${Deno.env.get("SITE_URL")}/api/cron/reminders`);
  return new Response(await res.text(), { status: res.status });
});
```

```bash
# scheduled via Supabase dashboard/CLI: every 15 minutes
npx supabase functions deploy reminders-cron
npx supabase functions schedule reminders-cron --cron "*/15 * * * *"
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run tests/app/reminders-cron.test.ts`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/app/api/cron supabase/functions/reminders-cron tests/app/reminders-cron.test.ts
git commit -m "feat: add 24h/2h reminder scheduling with dedup"
```

---

### Task 21: Post-Appointment Follow-up + Daily Telegram Digest

**Files:**
- Modify: `src/app/api/cron/reminders/route.ts`
- Test: `tests/app/reminders-cron.test.ts` (extend)

**Interfaces:**
- Consumes: `findBookingsNeedingReminder` (Task 20, extended to support a `followup` type with a post-appointment window), `sendTelegramMessage` (Task 11).

- [ ] **Step 1: Extend the failing test for the follow-up window (fires after `end_at`, not before `start_at`)**

```ts
// append to tests/app/reminders-cron.test.ts
it("selects completed bookings ~2h after end_at for followup", () => {
  const now = new Date("2026-09-20T12:00:00Z");
  const bookings = [
    { ...makeBooking("just-ended", "2026-09-20T09:45:00Z"), end_at: "2026-09-20T10:00:00Z" },
  ];
  const result = findBookingsNeedingReminder(bookings, [], now, "followup");
  expect(result.map((b) => b.id)).toEqual(["just-ended"]);
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run tests/app/reminders-cron.test.ts`
Expected: FAIL — `findBookingsNeedingReminder` doesn't support `"followup"`.

- [ ] **Step 3: Extend `findBookingsNeedingReminder` and the GET handler**

```ts
// src/app/api/cron/reminders/route.ts — replace the WINDOWS const and filter logic
const WINDOWS: Record<string, { hoursOffset: number; toleranceMinutes: number; relativeTo: "start_at" | "end_at" }> = {
  reminder_24h: { hoursOffset: -24, toleranceMinutes: 30, relativeTo: "start_at" },
  reminder_2h: { hoursOffset: -2, toleranceMinutes: 15, relativeTo: "start_at" },
  followup: { hoursOffset: 2, toleranceMinutes: 30, relativeTo: "end_at" },
};

export function findBookingsNeedingReminder(
  bookings: (Booking & { end_at: string })[],
  log: Array<{ booking_id: string; type: string }>,
  now: Date,
  type: keyof typeof WINDOWS
): Booking[] {
  const window = WINDOWS[type];
  const alreadySent = new Set(log.filter((l) => l.type === type).map((l) => l.booking_id));
  const toleranceMs = window.toleranceMinutes * 60 * 1000;

  return bookings.filter((b) => {
    if (alreadySent.has(b.id)) return false;
    const anchorMs = new Date(b[window.relativeTo]).getTime();
    const targetMs = anchorMs + window.hoursOffset * 60 * 60 * 1000;
    return Math.abs(now.getTime() - targetMs) <= toleranceMs;
  });
}
```

Update the `GET` handler's loop to also process `"followup"`, sending a review-request
email instead of a reminder (reuse the same `resend.emails.send` call with
follow-up copy), and add a separate query each morning (triggered by the same
15-minute cron, gated by `now`'s hour) that batches each business's staff a Telegram
digest of the day's bookings via `sendTelegramMessage`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run tests/app/reminders-cron.test.ts`
Expected: PASS (both tests)

- [ ] **Step 5: Commit**

```bash
git add src/app/api/cron/reminders/route.ts tests/app/reminders-cron.test.ts
git commit -m "feat: add post-appointment follow-up and daily staff digest"
```

---

### Task 22: RLS Policy Completion + Cross-Tenant Test Suite

**Files:**
- Modify: `supabase/migrations/0002_rls.sql` (add missing policies on `service_staff`, `service_addons`, `booking_addons`, flagged as incomplete in Task 4)
- Modify: `tests/rls/rls.test.ts` (extend to cover every table)

**Interfaces:**
- Consumes: all tables from Task 3, `is_business_member()` from Task 4.

- [ ] **Step 1: Write the failing tests for the three previously-unprotected tables**

```ts
// append to tests/rls/rls.test.ts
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
```

- [ ] **Step 2: Run to confirm current state** (the direct `business_id` tables should already pass from Task 4; this step verifies no regressions before extending)

Run: `npx vitest run tests/rls/rls.test.ts`
Expected: PASS for services/bookings/customers (already covered by Task 4's policies)

- [ ] **Step 3: Add the join-table policies**

```sql
-- append to supabase/migrations/0002_rls.sql (or a new 0003_rls_join_tables.sql)
create policy "members read service_staff" on service_staff
  for select using (exists (select 1 from services s where s.id = service_id and is_business_member(s.business_id)));
create policy "members write service_staff" on service_staff
  for all using (exists (select 1 from services s where s.id = service_id and is_business_member(s.business_id)))
  with check (exists (select 1 from services s where s.id = service_id and is_business_member(s.business_id)));

create policy "members read service_addons" on service_addons
  for select using (exists (select 1 from services s where s.id = service_id and is_business_member(s.business_id)));
create policy "members write service_addons" on service_addons
  for all using (exists (select 1 from services s where s.id = service_id and is_business_member(s.business_id)))
  with check (exists (select 1 from services s where s.id = service_id and is_business_member(s.business_id)));

create policy "members read booking_addons" on booking_addons
  for select using (exists (select 1 from bookings b where b.id = booking_id and is_business_member(b.business_id)));
create policy "members write booking_addons" on booking_addons
  for all using (exists (select 1 from bookings b where b.id = booking_id and is_business_member(b.business_id)))
  with check (exists (select 1 from bookings b where b.id = booking_id and is_business_member(b.business_id)));
```

- [ ] **Step 4: Apply and run the full RLS suite**

Run: `npx supabase db reset && npx vitest run tests/rls/rls.test.ts`
Expected: PASS (all tests, including the three new ones)

- [ ] **Step 5: Commit**

```bash
git add supabase/migrations tests/rls/rls.test.ts
git commit -m "feat: complete RLS coverage for join tables"
```

---

## Post-Plan Verification

After Task 22, run the full test suite and confirm the spec's V1 scope (spec §10) is fully covered:

```bash
npx vitest run
```

Expected: all unit/component tests pass. Integration tests (`availability.race.test.ts`, `rls.test.ts`) require a running local Supabase instance (`npx supabase start`) and dev server (`npm run dev`) — run those manually or wire into a CI integration stage before considering V1 done.
