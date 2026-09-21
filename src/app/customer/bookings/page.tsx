import { createServerClient } from "@/lib/supabase/server";
import { splitBookingsByTab } from "./tabs";
import { cancelMyBooking } from "./actions";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import type { Booking, Business, Service } from "@/lib/types/database";

export default async function MyBookingsPage() {
  const supabase = await createServerClient();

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
