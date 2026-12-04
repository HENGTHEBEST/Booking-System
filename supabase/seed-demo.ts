// supabase/seed-demo.ts
// Run with: npx tsx supabase/seed-demo.ts
//
// Populates the live Supabase project with a handful of realistic demo
// businesses for showcasing both sides of the app to a client. Each one is
// a real row in the actual schema (real business/service/staff/customer/
// booking creation path — nothing is faked in the UI layer), just with
// sample content instead of a real operator's own data. Safe to re-run:
// it checks for existing rows by name/email before inserting.
import { createAdminClient } from "@/lib/supabase/admin";
import type { BookingStatus, PaymentStatus } from "@/lib/types/database";

const DEMO_PASSWORD = "demo-password-123";

interface DemoCustomer {
  name: string;
  email: string;
}

interface DemoBooking {
  serviceIndex: number;
  customerIndex: number;
  daysFromNow: number; // negative = past
  hour: number;
  status: BookingStatus;
  payment_status: PaymentStatus;
}

const BUSINESSES = [
  {
    id: "d0000000-0000-0000-0000-000000000001",
    ownerEmail: "owner.atelier-noir@aptly.local",
    slug: "atelier-noir-grooming",
    name: "Atelier Noir Grooming Lounge",
    industry_template: "barber" as const,
    cover_image_url: "/images/demo/barbershop.png",
    cancellation_policy: "Cancel or reschedule at least 24 hours in advance to avoid a no-show fee.",
    services: [
      { name: "Signature Haircut & Rinse", duration_minutes: 45, price_cents: 5500, buffer_minutes: 10 },
      { name: "Beard Sculpt & Hot Towel", duration_minutes: 30, price_cents: 3500, buffer_minutes: 10 },
      { name: "Full Grooming Ritual", duration_minutes: 75, price_cents: 9000, buffer_minutes: 15 },
    ],
    staff: [
      {
        name: "Julian Vance",
        role: "Master Barber",
        bio: "Twelve years behind the chair, specializing in precision fades and hot-towel shaves.",
        photo_url: "/images/demo/staff-portrait-1.png",
      },
    ],
    customers: [
      { name: "David Kim", email: "david.kim@demo.local" },
      { name: "Marcus Reed", email: "marcus.reed@demo.local" },
      { name: "Ahmed Farouk", email: "ahmed.farouk@demo.local" },
      { name: "Noah Bennett", email: "noah.bennett@demo.local" },
    ],
    bookings: [
      { serviceIndex: 0, customerIndex: 0, daysFromNow: 0, hour: 10, status: "confirmed", payment_status: "paid" },
      { serviceIndex: 1, customerIndex: 1, daysFromNow: 0, hour: 14, status: "pending", payment_status: "unpaid" },
      { serviceIndex: 2, customerIndex: 2, daysFromNow: 1, hour: 11, status: "confirmed", payment_status: "deposit_paid" },
      { serviceIndex: 0, customerIndex: 3, daysFromNow: 2, hour: 9, status: "pending", payment_status: "unpaid" },
      { serviceIndex: 0, customerIndex: 0, daysFromNow: -3, hour: 10, status: "completed", payment_status: "paid" },
      { serviceIndex: 1, customerIndex: 1, daysFromNow: -7, hour: 15, status: "no_show", payment_status: "unpaid" },
      { serviceIndex: 2, customerIndex: 2, daysFromNow: -10, hour: 13, status: "completed", payment_status: "paid" },
    ] as DemoBooking[],
  },
  {
    id: "d0000000-0000-0000-0000-000000000002",
    ownerEmail: "owner.kanso-wellness@aptly.local",
    slug: "kanso-wellness-clinic",
    name: "Kanso Wellness Clinic",
    industry_template: "clinic" as const,
    cover_image_url: "/images/demo/wellness-clinic.png",
    cancellation_policy: "A 50% deposit is required; cancellations within 48 hours forfeit the deposit.",
    services: [
      { name: "Initial Consultation", duration_minutes: 30, price_cents: 6000, buffer_minutes: 10 },
      { name: "Follow-up Session", duration_minutes: 20, price_cents: 4000, buffer_minutes: 5 },
    ],
    staff: [
      { name: "Dr. Sophia Chen", role: "Lead Practitioner", bio: "Board-certified, focused on integrative wellness plans." },
    ],
    customers: [
      { name: "Elena Rostova", email: "elena.rostova@demo.local" },
      { name: "Priya Nair", email: "priya.nair@demo.local" },
      { name: "Thomas Wren", email: "thomas.wren@demo.local" },
    ],
    bookings: [
      { serviceIndex: 0, customerIndex: 0, daysFromNow: 0, hour: 9, status: "confirmed", payment_status: "deposit_paid" },
      { serviceIndex: 1, customerIndex: 1, daysFromNow: 1, hour: 13, status: "pending", payment_status: "unpaid" },
      { serviceIndex: 0, customerIndex: 2, daysFromNow: -5, hour: 10, status: "completed", payment_status: "paid" },
    ] as DemoBooking[],
  },
  {
    id: "d0000000-0000-0000-0000-000000000003",
    ownerEmail: "owner.lumina-studio@aptly.local",
    slug: "lumina-studio-photography",
    name: "Lumina Studio Photography",
    industry_template: "photographer" as const,
    cover_image_url: "/images/demo/photo-studio.png",
    cancellation_policy: "Sessions rescheduled with less than 72 hours notice incur a 25% fee.",
    services: [
      { name: "Portrait Session", duration_minutes: 90, price_cents: 25000, buffer_minutes: 30 },
      { name: "Editorial Lookbook", duration_minutes: 180, price_cents: 60000, buffer_minutes: 30 },
    ],
    staff: [
      { name: "Claire Dubois", role: "Principal Photographer", bio: "Editorial and portrait work for a decade, published internationally." },
    ],
    customers: [
      { name: "Soren Kierk", email: "soren.kierk@demo.local" },
      { name: "Amara Rhodes", email: "amara.rhodes@demo.local" },
    ],
    bookings: [
      { serviceIndex: 0, customerIndex: 0, daysFromNow: 0, hour: 11, status: "confirmed", payment_status: "paid" },
      { serviceIndex: 1, customerIndex: 1, daysFromNow: 3, hour: 10, status: "pending", payment_status: "deposit_paid" },
    ] as DemoBooking[],
  },
  {
    id: "d0000000-0000-0000-0000-000000000004",
    ownerEmail: "owner.apex-strategy@aptly.local",
    slug: "apex-strategy-advisory",
    name: "Apex Strategy Advisory",
    industry_template: "consultant" as const,
    cover_image_url: "/images/demo/consulting-office.png",
    cancellation_policy: "Rescheduling is free with 24 hours notice.",
    services: [
      { name: "Strategy Session", duration_minutes: 60, price_cents: 30000, buffer_minutes: 15 },
      { name: "Founders 1:1 Diagnostic", duration_minutes: 45, price_cents: 20000, buffer_minutes: 15 },
    ],
    staff: [
      { name: "Marcus Sterling", role: "Principal Advisor", bio: "Former operator turned advisor to early-stage founders." },
    ],
    customers: [
      { name: "Kristin Lee", email: "kristin.lee@demo.local" },
      { name: "Liam Vance", email: "liam.vance@demo.local" },
    ],
    bookings: [
      { serviceIndex: 0, customerIndex: 0, daysFromNow: 0, hour: 15, status: "confirmed", payment_status: "paid" },
      { serviceIndex: 1, customerIndex: 1, daysFromNow: 4, hour: 9, status: "pending", payment_status: "unpaid" },
    ] as DemoBooking[],
  },
];

function startOfDayIso(daysFromNow: number, hour: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysFromNow);
  d.setUTCHours(hour, 0, 0, 0);
  return d.toISOString();
}

async function ensureUser(supabase: ReturnType<typeof createAdminClient>, email: string): Promise<string> {
  const { data: existing } = await supabase.auth.admin.listUsers();
  const found = existing.users.find((u) => u.email === email);
  if (found) return found.id;

  const { data: created, error } = await supabase.auth.admin.createUser({
    email,
    password: DEMO_PASSWORD,
    email_confirm: true,
    user_metadata: { role: "business" },
  });
  if (error || !created.user) throw new Error(`Failed to create ${email}: ${error?.message}`);
  return created.user.id;
}

async function main() {
  const supabase = createAdminClient();

  for (const biz of BUSINESSES) {
    const ownerId = await ensureUser(supabase, biz.ownerEmail);

    const { error: bizError } = await supabase.from("businesses").upsert({
      id: biz.id,
      slug: biz.slug,
      name: biz.name,
      industry_template: biz.industry_template,
      cover_image_url: biz.cover_image_url,
      cancellation_policy: biz.cancellation_policy,
      timezone: "UTC",
      owner_user_id: ownerId,
    });
    if (bizError) throw new Error(`Failed to seed business ${biz.slug}: ${bizError.message}`);

    // No unique constraint on (business_id, name) for services/staff/customers,
    // so upsert-by-onConflict isn't available — check-then-insert-or-update
    // instead, keeping this script safely re-runnable.
    const serviceIds: string[] = [];
    for (const service of biz.services) {
      const { data: existingService } = await supabase
        .from("services")
        .select("id")
        .eq("business_id", biz.id)
        .eq("name", service.name)
        .maybeSingle();

      const payload = {
        business_id: biz.id,
        name: service.name,
        duration_minutes: service.duration_minutes,
        price_cents: service.price_cents,
        buffer_minutes: service.buffer_minutes,
      };
      if (existingService) {
        await supabase.from("services").update(payload).eq("id", existingService.id);
        serviceIds.push(existingService.id);
      } else {
        const { data: inserted } = await supabase.from("services").insert(payload).select("id").single();
        serviceIds.push(inserted!.id);
      }
    }

    const staffIds: string[] = [];
    for (const staffMember of biz.staff) {
      const { data: existingStaff } = await supabase
        .from("staff")
        .select("id")
        .eq("business_id", biz.id)
        .eq("name", staffMember.name)
        .maybeSingle();

      const payload = {
        business_id: biz.id,
        name: staffMember.name,
        role: staffMember.role,
        bio: staffMember.bio,
        photo_url: "photo_url" in staffMember ? staffMember.photo_url : null,
        working_hours: {
          monday: { start: "09:00", end: "17:00" },
          tuesday: { start: "09:00", end: "17:00" },
          wednesday: { start: "09:00", end: "17:00" },
          thursday: { start: "09:00", end: "17:00" },
          friday: { start: "09:00", end: "17:00" },
        },
      };
      if (existingStaff) {
        await supabase.from("staff").update(payload).eq("id", existingStaff.id);
        staffIds.push(existingStaff.id);
      } else {
        const { data: inserted } = await supabase.from("staff").insert(payload).select("id").single();
        staffIds.push(inserted!.id);
      }
    }

    const customerIds: string[] = [];
    for (const customer of (biz.customers as DemoCustomer[]) ?? []) {
      const { data: existingCustomer } = await supabase
        .from("customers")
        .select("id")
        .eq("business_id", biz.id)
        .eq("email", customer.email)
        .maybeSingle();

      if (existingCustomer) {
        customerIds.push(existingCustomer.id);
      } else {
        const { data: inserted } = await supabase
          .from("customers")
          .insert({ business_id: biz.id, name: customer.name, email: customer.email })
          .select("id")
          .single();
        customerIds.push(inserted!.id);
      }
    }

    for (const booking of (biz.bookings as DemoBooking[]) ?? []) {
      const serviceId = serviceIds[booking.serviceIndex];
      const customerId = customerIds[booking.customerIndex];
      const staffId = staffIds[0];
      const service = biz.services[booking.serviceIndex];
      const startAt = startOfDayIso(booking.daysFromNow, booking.hour);
      const endAt = new Date(new Date(startAt).getTime() + service.duration_minutes * 60000).toISOString();

      const { data: existingBooking } = await supabase
        .from("bookings")
        .select("id")
        .eq("staff_id", staffId)
        .eq("start_at", startAt)
        .maybeSingle();

      if (!existingBooking) {
        await supabase.from("bookings").insert({
          business_id: biz.id,
          service_id: serviceId,
          staff_id: staffId,
          customer_id: customerId,
          start_at: startAt,
          end_at: endAt,
          status: booking.status,
          payment_status: booking.payment_status,
        });
      }
    }

    console.log(`Seeded ${biz.name} (owner login: ${biz.ownerEmail} / ${DEMO_PASSWORD})`);
  }
}

main()
  .then(() => {
    console.log("Demo seed complete");
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
