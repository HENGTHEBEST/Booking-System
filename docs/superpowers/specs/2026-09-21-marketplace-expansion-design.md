# Aptly Marketplace Expansion — Design

> Supersedes the customer-facing parts of
> `docs/superpowers/specs/2026-09-19-booking-mvp-design.md` (guest checkout,
> §9's Fraunces/black-white design system). The business-owner side (data
> model, RLS, dashboard concepts) from that spec still stands except where
> noted below. This doc captures the decisions made across an extended
> design conversation plus three Google Stitch mockup exports
> (`UI..UX design for the system/*.zip`, extracted for reference).

## 1. Product shape

Aptly is a two-sided booking marketplace, not a single-tenant booking page
generator:

- **Business owners** sign up, run their shop (services, staff, hours),
  and manage bookings from a dashboard — this already exists and is kept.
- **Customers** now have real accounts (this is new). They sign up
  separately, browse a marketplace of every business on the platform,
  pick a business, pick a specific staff member, pick a time, and book.
  Guest checkout (the old `/b/[businessSlug]` flow with no login) is
  retired.

The two sides are completely separate applications sharing one database:
separate signup/login routes, separate session concerns, no unified
"switch role" UI (the Stitch mockups show a "Switch to Business" link in
the customer nav — dropped; a person needing both roles just has two
accounts, keeping the RLS/session model simple).

## 2. Data model changes

- **`customers.user_id`** (new, nullable `uuid references auth.users(id)`):
  links a business-scoped customer row to the customer's login identity.
  A customer still gets one row per business they've used (preserving the
  existing CRM notes/custom_fields per business from the original spec),
  but rows sharing a `user_id` belong to the same logged-in person, which
  is how "my bookings across every business" is queried.
- **`staff.photo_url`** (new, nullable `text`) and **`staff.bio`** (new,
  nullable `text`): shown on the customer-facing staff-selection step and
  the business's own staff detail page. `staff.photo_url` already existed
  in the Task 3 schema comment structure conceptually via `businesses`;
  confirming it's new for `staff` specifically.
- No new tables. `customer_accounts` as a separate table was considered
  and rejected (see the earlier brainstorm) in favor of the `user_id`
  column — smaller migration, doesn't touch the already-working CRM code.

## 3. Routes

**Retired** (guest checkout, no longer reachable):
`/b/[businessSlug]`, `/b/[businessSlug]/book`,
`/b/[businessSlug]/booking/[bookingId]`, and the guest-facing parts of
`POST /api/bookings` (it becomes customer-authenticated — see §5).

**New — customer side** (all under `/customer`):
- `/customer/signup`, `/customer/login`
- `/customer/marketplace` — browse/search/filter businesses by industry
  type; the customer's home after login
- `/customer/shops/[businessSlug]` — a shop's services + staff, replaces
  the old `/b/[businessSlug]`
- `/customer/shops/[businessSlug]/book` — booking wizard: choose staff →
  choose date/time → confirm details → confirmation
- `/customer/bookings` — My Bookings (upcoming/past/cancelled tabs,
  cancel, book again, .ics download)
- `/customer/account` — edit name/phone/email

**Unchanged — business side:** `/signup`, `/login`, `/dashboard/*`.

**Changed — business side:**
- `/dashboard/staff` becomes a list-only view; clicking a staff member (or
  "Add staff") opens `/dashboard/staff/[staffId]` (new) — the detail/edit
  page combining the profile+schedule-template editor with that person's
  actual upcoming/today bookings (see §6). No staff filter is added to
  `/dashboard/calendar` — that idea was superseded by putting per-staff
  schedule visibility on the staff detail page instead.
- `/` (landing page) is rebuilt — it's still the unmodified
  `create-next-app` template today. Two equally weighted CTAs: "For
  businesses" → `/signup`, "Book an appointment" → `/customer/signup`.

## 4. Auth model

Both business owners and customers are Supabase Auth users
(`auth.users`), distinguished only by which app table references them:
`businesses.owner_user_id` / `staff.user_id` for the business side,
`customers.user_id` for the customer side. There is no `role` column and
no unified login — which page you sign up/in through determines which
experience you land in. `getCurrentBusiness()` (existing) stays as-is; a
new parallel `getCurrentCustomer()` resolves the signed-in customer by
`auth.uid()`.

Google OAuth sign-in is deferred (needs external credential setup) —
email/password only for this build.

## 5. Booking flow changes

The wizard gains an explicit staff-selection step, and moves under
`/customer/shops/[businessSlug]/book`:

1. Choose a service (from the shop page, as today).
2. **Choose a staff member** (new) — a list of the business's staff who
   can perform that service (via `service_staff`), showing photo/name/role.
3. Choose a date + time slot — `getAvailableSlots` is called with that one
   staff member's id (the API already supports an optional `staffId`
   filter; this makes it required in the wizard's second call).
4. Confirm details — name/email/phone pre-filled from the customer's
   account (still editable), the business's `cancellation_policy` text
   shown before confirming.
5. Confirmation screen.

`POST /api/bookings` changes: it now requires an authenticated customer
session (reads the customer via the session-bound server client, not just
the service-role admin client), takes an explicit `staffId` instead of
auto-assigning from `chosenSlot.availableStaffIds[0]`, and upserts the
`customers` row with that customer's `user_id` set.

"Book again" pre-fills the wizard with the same business/service/staff
and drops the customer at step 3 (date/time).

## 6. Staff detail page (business side)

Replacing the flat staff list-only page:

- **List page** (`/dashboard/staff`): cards with photo, name, role, a
  compact weekly-hours summary, Telegram-linked status, Edit/Remove.
- **Detail page** (`/dashboard/staff/[staffId]`), two sections:
  - *Profile & schedule template:* name, role, photo, bio, a weekly
    working-hours editor (per-day on/off + start/end time), breaks within
    a working day, one-off blocked dates (vacation/days off), Telegram
    link status/action.
  - *This person's actual bookings:* a "today" count/summary plus their
    upcoming bookings (customer, service, date/time, status) — read-only,
    sourced from real `bookings` rows for that `staff_id`.

## 7. What we deliberately did NOT copy from the Stitch mockups

The mockups include AI-invented flourishes that don't correspond to real
data or integrations. None of these are built:
- Star ratings / review counts on marketplace cards (no reviews feature;
  explicitly deferred in the original spec).
- Distance ("0.4 mi") on marketplace cards (no location data collected).
- "Projected Volume," "30-Day Client Retention," "Rank #1 in Atelier &
  Co." and similar analytics — no historical/comparative analytics
  pipeline exists; not fabricating numbers.
- "Real-time sync with Stripe terminal / Atelier CalDAV server" banner
  text — no such integrations exist.
- PDF/financial "Receipt" downloads — there's no real payment processor
  behind `payment_status` (it's a manual toggle); a generated receipt
  would misrepresent a real transaction. A plain booking summary is fine;
  calling it a receipt is not.
- Video-meeting links (e.g. "Format: Google Meet") — no video integration.
- "Continue with Google" — deferred per §4.

## 8. Design system (supersedes original spec §9)

Adopting the Stitch-generated system consistently across every screen
(both the "Aptly"-branded and "Kairo"-branded mockup exports used the same
underlying token shape; standardizing on the Aptly-branded one since
that's the chosen product name).

- **Typography:** Plus Jakarta Sans for headings/display (weight 500–600,
  tight tracking -0.02em to -0.03em), Inter for body/UI text. This
  replaces the original spec's Fraunces serif pairing.
- **Color:**
  - Canvas: `#F9FAFB`. Card/surface: `#FFFFFF`. Nested surface/controls:
    `#F4F4F6`.
  - Text: primary `#09090B`, secondary `#71717A`, muted/placeholder
    `#A1A1AA`.
  - Borders: `#E4E4E7` default, `#D4D4D8` selected/emphasis.
  - Error/destructive: `#BA1A1A`.
- **Shape:** 4px radius for buttons/inputs/badges/tabs; 8px for cards;
  fully-rounded pills reserved for status indicators only.
- **Elevation:** hairline 1px borders instead of shadows on resting
  cards; soft diffused shadows reserved for floating menus/modals only.
- **Status pills** (adapting the mockup's scheme to keep the original
  spec's deliberate no-show/red distinction): filled `#09090B` = confirmed,
  `#F4F4F6` outlined = pending, `#F9FAFB` with `#71717A` text = completed,
  dashed muted border = cancelled, and — kept from the original spec,
  intentionally not matching the mockup's undifferentiated muted style for
  this state — **filled `#BA1A1A` with white text = no-show**, since
  distinguishing "didn't show up" from "was cancelled" is an operationally
  important, deliberate signal for the owner.

## 9. Authorization changes (RLS + a pre-existing gap)

**New RLS policies** for customer self-service, mirroring the existing
`is_business_member()` pattern:
- `customers`: a customer can select/update rows where `user_id = auth.uid()`.
- `bookings`: a customer can select rows whose `customer_id` maps to a
  `customers` row they own (`user_id = auth.uid()`).

**Pre-existing gap being fixed, not introduced:** `PATCH
/api/bookings/[id]` currently uses the service-role admin client with no
caller-identity check at all — under the old guest-checkout model this
was tolerable because the bookingId itself (from the emailed link) was
the only credential. That reasoning doesn't hold once customers have real
accounts and a "Cancel" button in a logged-in UI. The route needs to
branch on action and verify the caller:
- `cancel`: caller must be the authenticated customer who owns that
  booking (session client + the new `bookings` RLS policy), OR the
  business owner/staff (existing `is_business_member`-backed access).
- `set_payment_status` / other owner-only actions: caller must be the
  business owner/staff for that booking's business — unchanged behavior,
  just now actually checked instead of implicitly trusted.

## 10. Testing approach

Same discipline as the original 22-task build: unit tests for pure
helpers (staff-selection filtering, ICS generation, customer-scoped
booking queries where feasible to test without a live DB), `tsc --noEmit`
and `next build` as continuous verification gates, integration tests
(RLS, race condition) marked as requiring a live Supabase instance per
the existing pattern.
