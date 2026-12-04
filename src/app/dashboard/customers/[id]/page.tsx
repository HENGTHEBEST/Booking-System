import { createServerClient } from "@/lib/supabase/server";
import { computeCustomerStats } from "@/lib/customer-stats";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Reveal } from "@/components/motion/Reveal";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Booking, Service } from "@/lib/types/database";
import { SectionBackground } from "@/components/ui/PageBackground";

export default async function CustomerProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createServerClient();
  const [{ data: customer }, { data: bookings }] = await Promise.all([
    supabase.from("customers").select("*").eq("id", id).single(),
    supabase.from("bookings").select("*").eq("customer_id", id).order("start_at", { ascending: false }),
  ]);
  if (!customer) notFound();

  const bookingList = (bookings as Booking[]) ?? [];
  const stats = computeCustomerStats(bookingList);

  const { data: services } = await supabase.from("services").select("*").eq("business_id", customer.business_id);
  const serviceById = new Map(((services as Service[] | null) ?? []).map((s) => [s.id, s]));
  const completedBookings = bookingList.filter((b) => b.status === "completed");
  const totalSpendCents = completedBookings.reduce(
    (sum, b) => sum + (serviceById.get(b.service_id)?.price_cents ?? 0),
    0
  );
  const attendedCount = completedBookings.length;
  const reliabilityBase = attendedCount + stats.noShowCount;
  const reliabilityPct = reliabilityBase > 0 ? Math.round((attendedCount / reliabilityBase) * 100) : 100;
  const isVip = totalSpendCents >= 50000 || bookingList.length >= 8;
  const memberSince = bookingList.length
    ? new Date(bookingList[bookingList.length - 1].created_at).toLocaleDateString(undefined, {
        month: "short",
        year: "numeric",
      })
    : null;

  return (
    <SectionBackground pattern={4} tint={false} opacity={0.12} className="-m-8 p-8">
    <div className="flex flex-col gap-6">
      <Link href="/dashboard/customers" className="text-xs text-muted hover:underline">
        ← Back to Customers
      </Link>

      <Reveal>
        <Card className="flex items-start gap-4 flex-wrap">
          <div className="w-16 h-16 rounded-md bg-ink text-white flex items-center justify-center text-xl font-semibold shrink-0">
            {customer.name.slice(0, 1).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-2xl font-semibold">{customer.name}</h1>
              {isVip && (
                <span className="text-[10px] uppercase tracking-wider font-semibold bg-ink text-white px-2 py-0.5 rounded-full">
                  VIP client
                </span>
              )}
              {memberSince && (
                <span className="text-[10px] uppercase tracking-wider font-semibold bg-surface2 px-2 py-0.5 rounded-full">
                  Member since {memberSince}
                </span>
              )}
            </div>
            <p className="text-sm text-muted mt-1">{customer.email}{customer.phone ? ` · ${customer.phone}` : ""}</p>
          </div>
        </Card>
      </Reveal>

      <StaggerGroup className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StaggerItem>
          <Card className="h-full">
            <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">Total appointments</div>
            <div className="font-display text-2xl font-semibold mt-1">{bookingList.length}</div>
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card className="h-full">
            <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">Lifetime spend</div>
            <div className="font-display text-2xl font-semibold mt-1">${(totalSpendCents / 100).toFixed(2)}</div>
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card className="h-full">
            <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">Attendance reliability</div>
            <div className="font-display text-2xl font-semibold mt-1">{reliabilityPct}%</div>
            <div className="text-[11px] text-muted mt-1">{stats.noShowCount} no-show{stats.noShowCount === 1 ? "" : "s"}</div>
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card className="h-full">
            <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">Last visit</div>
            <div className="font-display text-2xl font-semibold mt-1">
              {stats.lastVisit ? new Date(stats.lastVisit).toLocaleDateString() : "—"}
            </div>
          </Card>
        </StaggerItem>
      </StaggerGroup>

      <div className="flex flex-col gap-2">
        <h2 className="font-medium text-sm text-muted uppercase tracking-wider">Booking history</h2>
        <StaggerGroup className="flex flex-col gap-2">
          {bookingList.map((b) => {
            const service = serviceById.get(b.service_id);
            return (
              <StaggerItem key={b.id}>
                <Card className="flex justify-between items-center hover-lift">
                  <div>
                    <div className="text-sm font-medium">{service?.name ?? "Service"}</div>
                    <div className="text-xs text-muted">
                      {new Date(b.start_at).toLocaleString()}
                      {service && ` · ${service.duration_minutes} min · $${(service.price_cents / 100).toFixed(2)}`}
                    </div>
                  </div>
                  <Badge status={b.status}>{b.status}</Badge>
                </Card>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
        {bookingList.length === 0 && <p className="text-sm text-muted">No bookings yet.</p>}
      </div>
    </div>
    </SectionBackground>
  );
}
