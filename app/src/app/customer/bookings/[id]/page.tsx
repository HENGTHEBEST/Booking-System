import { notFound } from "next/navigation";
import Link from "next/link";
import { createServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { cancelMyBooking } from "../actions";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { Booking } from "@/lib/types/database";
import { SectionBackground } from "@/components/ui/PageBackground";

const PAYMENT_LABEL: Record<Booking["payment_status"], string> = {
  unpaid: "Not paid yet",
  deposit_paid: "Deposit paid",
  paid: "Paid in full",
};

export default async function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createServerClient();

  // RLS ("customers read own bookings") scopes this to the caller's own
  // booking, so a booking that isn't theirs (or doesn't exist) resolves to
  // null rather than leaking someone else's data.
  const { data: bookingRow } = await supabase.from("bookings").select("*").eq("id", id).maybeSingle();
  if (!bookingRow) notFound();
  const booking = bookingRow as Booking;

  const admin = createAdminClient();
  const [{ data: business }, { data: service }, { data: staffMember }] = await Promise.all([
    admin.from("businesses").select("*").eq("id", booking.business_id).maybeSingle(),
    admin.from("services").select("*").eq("id", booking.service_id).maybeSingle(),
    admin.from("staff").select("*").eq("id", booking.staff_id).maybeSingle(),
  ]);

  const start = new Date(booking.start_at);
  const end = new Date(booking.end_at);
  const priceCents = service?.price_cents ?? 0;
  const depositCents = service?.deposit_cents ?? 0;
  const balanceDueCents =
    booking.payment_status === "paid" ? 0 : booking.payment_status === "deposit_paid" ? priceCents - depositCents : priceCents;

  const canCancel = booking.status !== "cancelled" && start >= new Date();

  return (
    <SectionBackground pattern={3} className="min-h-[calc(100vh-73px)]">
      <div className="mx-auto max-w-xl px-4 py-12 flex flex-col gap-6">
        <Link href="/customer/bookings" className="text-sm text-muted hover:underline">
          ← My Bookings
        </Link>

        <Card className="!bg-cream-surface border-border/60 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {business?.cover_image_url ? (
                // eslint-disable-next-line @next/next/no-img-element -- arbitrary owner-provided URL
                <img
                  src={business.cover_image_url}
                  alt={business.name}
                  className="w-11 h-11 rounded-full object-cover border border-border/60 shrink-0"
                />
              ) : (
                <div className="w-11 h-11 rounded-full bg-ink text-white flex items-center justify-center text-base font-semibold shrink-0">
                  {(business?.name ?? "?").slice(0, 1).toUpperCase()}
                </div>
              )}
              <span className="font-display text-lg font-semibold truncate">{business?.name ?? "Business"}</span>
            </div>
            <Badge status={booking.status}>{booking.status}</Badge>
          </div>

          <div className="border-t border-border/60 pt-4">
            <div className="font-display text-2xl font-semibold">{service?.name ?? "Service"}</div>
            {service?.description && <p className="text-sm text-muted mt-1">{service.description}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4 bg-cream rounded-md p-4 text-sm">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">Date</div>
              <div className="font-medium mt-0.5">
                {start.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">Time</div>
              <div className="font-medium mt-0.5">
                {start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} –{" "}
                {end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">With</div>
              <div className="font-medium mt-0.5">{staffMember?.name ?? "Team member"}</div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">Duration</div>
              <div className="font-medium mt-0.5">{service?.duration_minutes ?? "—"} min</div>
            </div>
          </div>
        </Card>

        <Card className="flex flex-col gap-3">
          <h2 className="font-display text-lg font-semibold">Bill</h2>
          <div className="flex justify-between text-sm">
            <span className="text-muted">{service?.name ?? "Service"}</span>
            <span className="font-medium">${(priceCents / 100).toFixed(2)}</span>
          </div>
          {depositCents > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-muted">Deposit</span>
              <span className="font-medium">${(depositCents / 100).toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-border/60 pt-3">
            <span className="text-muted">Total</span>
            <span className="font-display text-xl">${(priceCents / 100).toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-sm text-muted">Payment status</span>
            <span className="text-sm font-medium">{PAYMENT_LABEL[booking.payment_status]}</span>
          </div>
          {balanceDueCents > 0 && booking.status !== "cancelled" && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted">Balance due at appointment</span>
              <span className="text-sm font-semibold">${(balanceDueCents / 100).toFixed(2)}</span>
            </div>
          )}
        </Card>

        {business?.cancellation_policy && (
          <p className="text-sm text-muted bg-cream-surface/80 border border-border/60 rounded p-3">
            {business.cancellation_policy}
          </p>
        )}

        <div className="flex gap-2">
          {canCancel && (
            <form action={cancelMyBooking.bind(null, booking.id)}>
              <Button variant="secondary" type="submit">Cancel booking</Button>
            </form>
          )}
          {business && service && (
            <Link href={`/customer/shops/${business.slug}/book?serviceId=${service.id}`}>
              <Button variant="ghost">Book again</Button>
            </Link>
          )}
        </div>
      </div>
    </SectionBackground>
  );
}
