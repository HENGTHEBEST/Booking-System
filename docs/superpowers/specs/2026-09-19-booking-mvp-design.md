# Multi-Industry Booking Platform — V1 MVP Design

Status: Approved for planning
Date: 2026-09-19
Scope: V1 MVP only. V2 (real payments, waitlist, recurring bookings, reviews) and V3 (AI assistant, predictive analytics) are separate future specs — see the roadmap in the product blueprint.

## 1. Purpose

A single booking engine that any service business (barber, salon, clinic, photographer,
consultant, tutor, therapist, etc.) can sign up to, configure, and immediately get a
public booking page for. The core data model and booking logic are industry-agnostic;
an `industry_template` only changes seed data, field labels, and vocabulary.

V1 goal: a business owner can register, set up services/staff/hours, publish a booking
page, and take real bookings — with automatic email confirmations/reminders for
customers and Telegram alerts for staff. Payment is status-tracked, not yet
gateway-integrated.

## 2. Tech Stack

- **Frontend/Backend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, deployed on Vercel
- **Database/Auth/Storage:** Supabase (Postgres + Auth + Storage), with Row-Level
  Security scoping every business-owned table by `business_id`
- **Scheduled jobs:** Supabase Edge Functions (cron) for reminder dispatch
- **Customer notifications:** Resend (transactional email)
- **Staff/owner notifications:** Telegram Bot API

## 3. Multi-Tenancy Approach

Shared schema, single Postgres database. Every business-scoped table carries a
`business_id` column. Postgres RLS policies enforce that:
- Owners/staff (authenticated via Supabase Auth) can only read/write rows where
  `business_id` matches a business they belong to.
- The public booking flow uses a scoped server-side service role for reads/writes
  gated by explicit business/service/staff ID checks in application code (never
  exposing the service role to the client).

This was chosen over schema-per-tenant or database-per-tenant: it's the standard
Supabase multi-tenant pattern, requires only one schema to migrate, and RLS gives
real database-enforced isolation — important since the Clinic template stores
sensitive consultation-topic data in `customers.custom_fields`.

## 4. Data Model

| Table | Key columns |
|---|---|
| `businesses` | id, slug (unique), name, industry_template, logo_url, timezone, opening_hours (jsonb), booking_policy, cancellation_policy, owner_user_id |
| `staff` | id, business_id, user_id (nullable), name, role, photo_url, working_hours (jsonb), breaks (jsonb), days_off (jsonb), telegram_chat_id (nullable) |
| `services` | id, business_id, name, description, price_cents, duration_minutes, buffer_minutes, deposit_cents, is_online |
| `service_staff` | service_id, staff_id — join table |
| `service_addons` | id, service_id, name, price_cents |
| `customers` | id, business_id, name, email, phone, notes, custom_fields (jsonb), created_at |
| `bookings` | id, business_id, service_id, staff_id, customer_id, start_at, end_at, status (`pending`\|`confirmed`\|`completed`\|`cancelled`\|`no_show`), payment_status (`unpaid`\|`deposit_paid`\|`paid`), notes |
| `booking_addons` | booking_id, addon_id |
| `notifications_log` | id, booking_id, channel (`email`\|`telegram`), type (`confirmation`\|`reminder_24h`\|`reminder_2h`\|`followup`\|`staff_alert`), sent_at, status |

`industry_template` (`barber`, `clinic`, `photographer`, `consultant`) is a lookup
of default seed services + `custom_fields` labels + terminology (e.g. "Session" vs
"Appointment" vs "Meeting") — not a separate code path.

A unique constraint on `bookings (staff_id, start_at)` acts as a database-level
backstop against double-booking race conditions.

## 5. Application Structure

```
/                                      marketing/landing page
/signup                                owner registration + industry template picker
/login                                 owner/staff login (Supabase Auth)
/dashboard                             protected owner/staff app
  /dashboard/calendar                  day/week/month booking calendar
  /dashboard/services                  manage services + add-ons
  /dashboard/staff                     manage staff, hours, breaks, Telegram link
  /dashboard/customers                 CRM list
  /dashboard/customers/[id]            customer profile
  /dashboard/settings                  business profile, policies, hours, template

/b/[businessSlug]                      public booking page (no auth required)
  /b/[businessSlug]/book               service → staff → date/time → info → confirm
  /b/[businessSlug]/booking/[bookingId]  manage-my-booking (cancel/reschedule via
                                          emailed link, no login required)
```

## 6. Booking-Availability Engine

Core logic is a pure, server-side, independently-testable function:

```
getAvailableSlots(businessId, serviceId, staffId?, date):
  1. Load service.duration_minutes + buffer_minutes
  2. Load candidate staff: chosen staff, or all staff who perform this service
  3. Per staff: load working_hours for the weekday, breaks, days_off,
     and existing bookings for that date
  4. Generate raw slots across working_hours in duration+buffer increments
  5. Subtract breaks, existing bookings (padded by buffer_minutes), days_off
  6. Merge across staff (slot available if ≥1 staff free); if staff was
     pre-selected, only that staff's availability applies
  7. Drop past slots, respecting business timezone
  8. Return [{ time, availableStaffIds }]
```

Called client-facing to render the time picker, and re-run server-side at booking
submission time inside a transaction to close the race-condition window; the
`(staff_id, start_at)` unique constraint is the final backstop.

**Booking creation flow:** customer submits → server re-validates slot availability →
insert `booking` (`pending` if `deposit_cents > 0`, else `confirmed`) → upsert
`customer` by email → send confirmation email (Resend) → send Telegram alert to
assigned staff.

## 7. Payment-Status Flow (V1 — tracked, not charged)

- `deposit_cents > 0`: booking created as `status: pending`, `payment_status: unpaid`.
  Customer sees "pending — pay your deposit to confirm" messaging with the business's
  own instructions. Staff Telegram alert includes a "Mark deposit paid" action.
- Owner/staff can change `payment_status` (`unpaid` → `deposit_paid` → `paid`) from
  the calendar/booking detail view at any time. Moving to `deposit_paid` or `paid`
  auto-flips `status` from `pending` to `confirmed`.
- `deposit_cents = 0`: booking is `confirmed` immediately, no payment gate.
- Implemented as an isolated `PaymentStatus` module (type + toggle component) so V2's
  real Stripe integration only touches this area, not the booking engine.

## 8. Notifications

**Customer-facing (email via Resend):**
- Booking confirmation (on creation)
- Reminder 24h before appointment
- Reminder 1–2h before appointment
- Post-appointment follow-up / review request

Reminders are dispatched by a scheduled Supabase Edge Function that queries
upcoming `bookings` and checks `notifications_log` to avoid duplicate sends.

**Staff/owner-facing (Telegram Bot API):**
- New booking created
- Booking cancelled by customer
- No-show marked
- Optional daily "today's schedule" digest

Staff link Telegram once via a bot deep-link (`t.me/<bot>?start=<staff_invite_token>`)
from `/dashboard/staff`, which captures `telegram_chat_id`.

## 9. Design System — Black & White Minimalist

- **Palette:** true black (`#0A0A0A`) / white (`#FFFFFF`) as the only structural
  colors, plus a grayscale ramp (`#F7F7F5`, `#EDEDEA`, `#8A8A85`, `#3A3A38`) for
  surfaces/borders/muted text. No brand accent color. Status is carried by shape
  and weight (filled black pill = confirmed, outlined pill = pending, struck-through
  gray row = cancelled), with one restrained red reserved for destructive/no-show
  states only, for accessibility.
- **Typography:** a refined serif for headlines/business names (Fraunces or
  Newsreader) paired with a clean grotesk for UI/body (Inter or Public Sans).
- **Imagery:** business's own uploaded logo/photo on their booking page hero; a
  subtle generative grayscale background (fine grid or gradient mesh) as fallback
  where none is uploaded — no stock photography. Staff photos shown as circular,
  black-and-white-filtered frames for visual consistency.
- **Components:** square or barely-rounded corners (2–4px radius), 1px borders
  instead of shadows, generous whitespace — reads as a well-typeset document, not
  a busy SaaS panel.
- **Dark mode:** true black↔white inversion, not a separate palette.

## 10. V1 Scope Boundary (explicitly out of scope for this spec)

- Real payment gateway (Stripe) — V2
- SMS notifications — dropped in favor of Telegram (staff) + email (customers)
- Smart waitlist, recurring bookings, reviews, coupons, gift cards — V2
- AI booking assistant, no-show prediction, business copilot — V3
- Multiple locations per business — V2
- Customer accounts/login — guest checkout only in V1 (booking managed via emailed
  link + `bookingId`, no password)

## 11. Testing Approach

- Unit tests for `getAvailableSlots` (the highest-risk logic — breaks, buffers,
  multi-staff merge, timezone edge cases, past-slot exclusion).
- Integration test for the booking creation race condition (two concurrent
  submissions for the same slot — exactly one should succeed).
- RLS policy tests: verify a staff member from Business A cannot read/write
  Business B's rows.
- Component tests for the booking wizard steps and the payment-status toggle.
