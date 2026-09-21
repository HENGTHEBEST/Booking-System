import { createServerClient } from "@/lib/supabase/server";
import { splitBookingsByTab } from "./tabs";
import { cancelMyBooking } from "./actions";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { clsx } from "clsx";
import Link from "next/link";
import type { Booking, Business, Service } from "@/lib/types/database";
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

  // businesses/services don't depend on the customer-rows lookup below, so
  // kick them off immediately instead of waiting on that chain first.
  const businessesPromise = supabase.from("businesses").select("*");
  const servicesPromise = supabase.from("services").select("*");

  // RLS ("customers read own rows") scopes this to the caller's own
  // business-scoped customer rows via customers.user_id = auth.uid() —
  // no manual filter needed here.
  const { data: myCustomerRows } = await supabase.from("customers").select("id, business_id");
  const customerIds = (myCustomerRows ?? []).map((c) => c.id);

  const { data: bookings } = await supabase
    .from("bookings")
    .select("*")
    .in("customer_id", customerIds.length ? customerIds : ["00000000-0000-0000-0000-000000000000"])
    .order("start_at", { ascending: false });

  const [{ data: businesses }, { data: services }] = await Promise.all([businessesPromise, servicesPromise]);
  const businessById = new Map(((businesses as Business[] | null) ?? []).map((b) => [b.id, b]));
  const serviceById = new Map(((services as Service[] | null) ?? []).map((s) => [s.id, s]));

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
    return (
      <Card key={b.id} className="!bg-cream-surface border-border/60 flex flex-col gap-2">
        <div className="flex justify-between items-start">
          <div>
            <div className="text-xs text-muted uppercase tracking-wide">{business?.name}</div>
            <div className="font-medium">{service?.name}</div>
          </div>
          <Badge status={b.status}>{b.status}</Badge>
        </div>
        <div className="text-sm text-muted">{new Date(b.start_at).toLocaleString()}</div>
        <div className="flex gap-2 pt-1">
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
