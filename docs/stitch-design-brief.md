# Booking Platform — UI Feature Brief (for Google Stitch)

## Product summary
A two-sided booking marketplace. **Business owners** (barbers, clinics,
photographers, consultants) sign up, configure their services/staff/hours,
and manage bookings from a dashboard. **Customers** create their own
account, browse a marketplace of businesses, pick a business, pick a
specific staff member, pick a time, and book. Both sides are completely
separate experiences with their own sign-up/login and their own area of
the app.

## Screens to design

### Shared entry point

**1. Landing page** (public, unauthenticated)
Purpose: explain the product and route visitors to the correct side.
- Hero: headline + one-line value prop.
- Two clear paths, presented as equally prominent options: **"For
  businesses"** (leads to business signup/login) and **"Book an
  appointment"** (leads to customer signup/login).
- A short "how it works" section.
- Footer with minimal links.

---

### Business owner side

**2. Business signup** — Business name, industry template dropdown
(Barber/Salon, Clinic, Photographer, Consultant), email, password.

**3. Business login** — Email, password.

**4. Dashboard shell** — Left sidebar (business name + nav: Calendar,
Services, Staff, Customers, Settings), main content area.

**5. Dashboard — Calendar** (default page after login) — Bookings grouped
by day; each row shows time, service, customer, a status indicator
(pending/confirmed/completed/cancelled/no-show), a payment-status control
(Unpaid → Deposit paid → Paid), and an action control
(Confirm/Complete/No-show/Cancel).

**6. Dashboard — Services** — List of services (name, duration, price,
remove action) + an add-service form (name, duration, price, buffer
minutes, deposit).

**7. Dashboard — Staff (list)** — Each staff member shown with photo,
name, role, a compact summary of their weekly hours (e.g. "Mon–Fri
9:00–17:00"), Telegram-linked status or "Link Telegram" action, and
Edit/Remove actions. An "Add staff" action opens the detail view below.

**7a. Staff detail / edit** — Opened by clicking a staff member (or "Add
staff"). Two parts:
  - *Profile & schedule template:* name, role, photo, bio; a weekly
    working-hours editor (per-day on/off toggle with start/end time);
    breaks within a working day (e.g. lunch); one-off days off (specific
    blocked dates, e.g. vacation); Telegram link status/action; save
    changes. Name/role/photo/bio and the working hours are what a
    customer will see and book against on the booking side.
  - *This person's actual bookings:* a schedule view of who has booked
    this staff member and when — a "today" summary (how many sessions
    they have today) plus their upcoming bookings (customer, service,
    date/time, status).

**8. Dashboard — Customers (list)** — List of customers who've booked with
this business: name, email. Clicking opens the profile.

**9. Dashboard — Customer profile** — Customer name header, stats
(no-show count, last visit date), booking history with this business.

---

### Customer side

**10. Customer signup** — Name, email, phone, password.

**11. Customer login** — Email, password. 

**12. Marketplace / browse businesses** (the customer's home after
login) — A searchable, filterable list of businesses: search by name,
filter by business type (Barber/Salon, Clinic, Photographer, Consultant).
Each result shows business name and type. Selecting one opens its shop
page.

**13. Shop page** — A single business's page from the customer's point of
view: business name, list of its services (name, duration, price, "Book"
action per service), and its cancellation policy shown somewhere visible
on the page.

**14. Booking wizard** — Multi-step flow after choosing a service:
  - Step 1: choose a staff member — a list of the business's staff with
    photo, name, and role.
  - Step 2: choose a date and an available time slot for that specific
    staff member.
  - Step 3: confirm details — name/email/phone pre-filled from the
    customer's account (editable), a reminder of the cancellation policy,
    and a "Confirm booking" action.
  - Step 4: confirmation — "You're booked" + note that a confirmation
    email is on its way.

**15. My Bookings** — A list of the customer's bookings across every
business they've used, split into upcoming and past. Each upcoming
booking shows business name, service, staff, date/time, status, and two
actions: **Cancel** and **Book again** (re-opens the booking wizard
pre-filled with the same business/service/staff). Past bookings show the
same info without those actions (or without Cancel, at least).

**16. Account settings** — Edit name, phone, and email.

## Reusable components implied
Button (primary/secondary/ghost), status indicator (5 states), Card
(content container), Input (text/number/date/email), a staff-selection
tile/card (photo, name, role), and a business-result card for the
marketplace (name, type).

## Explicitly out of scope for this brief
No payment collection UI (payment status is a manual toggle, not a
checkout), no SMS, no admin/superadmin views, no multi-language UI, no
reviews/ratings, no favoriting/saving businesses, no location-based
("near me") search.
