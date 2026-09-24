import { createServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { splitBookingsByTab } from "./tabs";
import { cancelMyBooking } from "./actions";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { clsx } from "clsx";
import Link from "next/link";
import type { Booking, Business, Service, Staff } from "@/lib/types/database";
import { SectionBackground } from "@/components/ui/PageBackground";

type Tab = "upcoming" | "past" | "cancelled";

export default async function MyBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab: tabParam } = await searchParams;
  const activeTab: Tab = tabParam === "past" || tabParam === "cancelled" ? tabParam : "upcoming";

  const supabase = await createServerClient();
  // Business/service/staff reads are RLS-restricted to owners and staff, so
  // a customer's own session can't see them — use the admin client for this
  // public reference data (the per-user bookings/customers queries below
  // stay on the session client and keep RLS enforced).
  const admin = createAdminClient();

  // businesses/services don't depend on the customer-rows lookup below, so
  // kick them off immediately instead of waiting on that chain first.
  const businessesPromise = admin.from("businesses").select("*");
  const servicesPromise = admin.from("services").select("*");
  const staffPromise = admin.from("staff").select("*");

  // RLS ("customers read own rows") scopes this to the caller's own
  // business-scoped customer rows via customers.user_id = auth.uid() —
  // no manual filter needed here.
  const { data: myCustomerRows } = await supabase.from("customers").select("id, business_id");
  const customerIds = (myCustomerRows ?? []).map((c) => c.id);

  const { data: bookings } = await supabase
    .from("bookings")
    .select("*")
    .in("customer_id", customerIds.length ? customerIds : ["00000000-0000-0000-0000-000000000000"])
    .order("start_at", { ascending: true });

  const [{ data: businesses }, { data: services }, { data: staff }] = await Promise.all([
    businessesPromise,
    servicesPromise,
    staffPromise,
  ]);
  const businessById = new Map(((businesses as Business[] | null) ?? []).map((b) => [b.id, b]));
  const serviceById = new Map(((services as Service[] | null) ?? []).map((s) => [s.id, s]));
  const staffById = new Map(((staff as Staff[] | null) ?? []).map((s) => [s.id, s]));

  const { upcoming, past, cancelled } = splitBookingsByTab((bookings as Booking[] | null) ?? [], new Date());
  const tabs: Array<{ key: Tab; label: string; bookings: Booking[] }> = [
    { key: "upcoming", label: "Upcoming", bookings: upcoming },
    { key: "past", label: "Past", bookings: past },
    { key: "cancelled", label: "Cancelled", bookings: cancelled },
  ];
  const activeBookings = tabs.find((t) => t.key === activeTab)!.bookings;

  function BookingRow({ b }: { b: Booking }) {
    const business = businessById.get(b.business_id);
    const service = serviceById.get(b.service_id);
    const staffMember = staffById.get(b.staff_id);
    const start = new Date(b.start_at);

    return (
      <Card key={b.id} className="!bg-cream-surface border-border/60 hover:border-border-strong hover-lift transition-colors flex flex-col gap-3 !p-5">
        <Link href={`/customer/bookings/${b.id}`} className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {business?.cover_image_url ? (
                // eslint-disable-next-line @next/next/no-img-element -- arbitrary owner-provided URL
                <img
                  src={business.cover_image_url}
                  alt={business.name}
                  className="w-9 h-9 rounded-full object-cover border border-border/60 shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-ink text-white flex items-center justify-center text-sm font-semibold shrink-0">
                  {(business?.name ?? "?").slice(0, 1).toUpperCase()}
                </div>
              )}
              <span className="font-display text-base font-semibold text-ink truncate">
                {business?.name ?? "Business"}
              </span>
            </div>
            <Badge status={b.status}>{b.status}</Badge>
          </div>

          <div className="border-t border-border/60 pt-3 flex flex-col gap-1">
            <div className="flex items-center justify-between gap-3">
              <span className="font-display text-base font-semibold truncate">{service?.name ?? "Service"}</span>
              <span className="text-sm text-muted shrink-0">
                {start.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} ·{" "}
                {start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
            <div className="text-sm text-muted">
              {staffMember && <>with {staffMember.name}</>}
              {staffMember && service && " · "}
              {service && `${service.duration_minutes} min`}
            </div>
            {service?.description && <p className="text-sm text-muted mt-1">{service.description}</p>}
          </div>
        </Link>

        <div className="flex items-center justify-between pt-1">
          {service && (
            <span className="font-display text-base">${(service.price_cents / 100).toFixed(2)}</span>
          )}
          <div className="flex gap-2 ml-auto">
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
        </div>
      </Card>
    );
  }

  return (
    <SectionBackground pattern={3} className="min-h-[calc(100vh-73px)]">
    <div className="mx-auto max-w-2xl px-4 py-12 flex flex-col gap-6">
      <div>
        <span className="text-[11px] uppercase tracking-widest text-muted font-semibold">My Bookings</span>
        <h1 className="font-display text-3xl mt-1">Your appointments</h1>
      </div>

      <div className="flex gap-1 p-1 bg-cream rounded-md w-fit">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={`?tab=${t.key}`}
            className={clsx(
              "px-4 py-2 text-sm rounded transition-colors",
              activeTab === t.key ? "!bg-cream-surface font-semibold shadow-sm" : "text-muted hover:text-ink"
            )}
          >
            {t.label} ({t.bookings.length})
          </Link>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        {activeBookings.map((b) => (
          <BookingRow key={b.id} b={b} />
        ))}
        {activeBookings.length === 0 && (
          <p className="text-sm text-muted">Nothing here yet.</p>
        )}
      </div>
    </div>
    </SectionBackground>
  );
}
