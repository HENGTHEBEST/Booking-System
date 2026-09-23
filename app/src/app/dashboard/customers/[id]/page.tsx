import { createServerClient } from "@/lib/supabase/server";
import { computeCustomerStats } from "@/lib/customer-stats";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Reveal } from "@/components/motion/Reveal";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Booking, Service, Staff } from "@/lib/types/database";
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

  const [{ data: services }, { data: staff }] = await Promise.all([
    supabase.from("services").select("*").eq("business_id", customer.business_id),
    supabase.from("staff").select("*").eq("business_id", customer.business_id),
  ]);
  const serviceById = new Map(((services as Service[] | null) ?? []).map((s) => [s.id, s]));
  const staffById = new Map(((staff as Staff[] | null) ?? []).map((s) => [s.id, s]));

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

  const staffFrequency = new Map<string, number>();
  for (const b of bookingList) staffFrequency.set(b.staff_id, (staffFrequency.get(b.staff_id) ?? 0) + 1);
  const dedicatedStaffId = [...staffFrequency.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const dedicatedStaff = dedicatedStaffId ? staffById.get(dedicatedStaffId) : undefined;

  const now = Date.now();
  const nextSession = [...bookingList]
    .filter((b) => new Date(b.start_at).getTime() >= now && b.status !== "cancelled")
    .sort((a, b) => a.start_at.localeCompare(b.start_at))[0];
  const pastBookings = bookingList.filter((b) => b.id !== nextSession?.id);

  const initials = customer.name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <SectionBackground pattern={4} tint={false} opacity={0.12} className="-m-8 p-8">
      <div className="flex flex-col gap-6">
        <nav className="flex items-center gap-2 text-[11px] uppercase tracking-wider font-semibold text-muted">
          <Link href="/dashboard/customers" className="hover:text-ink transition-colors">
            Customers
          </Link>
          <span className="text-border-strong">/</span>
          <span className="text-ink">{customer.name}</span>
        </nav>

        <Reveal>
          <Card className="flex flex-col gap-6">
            <div className="flex items-start gap-4 flex-wrap">
              <div className="w-16 h-16 rounded-md bg-ink text-white flex items-center justify-center text-xl font-semibold shrink-0">
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-display text-3xl font-semibold text-ink">{customer.name}</h1>
                  {isVip && (
                    <span className="text-[10px] uppercase tracking-wider font-semibold bg-ink text-white px-2 py-0.5 rounded-full">
                      VIP client
                    </span>
                  )}
                  {memberSince && (
                    <span className="text-[10px] uppercase tracking-wider font-semibold bg-surface2 text-muted px-2 py-0.5 rounded-full">
                      Member since {memberSince}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4 flex-wrap mt-2 text-[13px] text-muted">
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">mail</span>
                    {customer.email}
                  </span>
                  {customer.phone && (
                    <span className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">smartphone</span>
                      {customer.phone}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 bg-surface2 rounded p-4">
              <StatCell label="Total appointments" value={String(bookingList.length)} sub={`${attendedCount} completed`} />
              <StatCell label="Lifetime spend" value={`$${(totalSpendCents / 100).toFixed(2)}`} sub="USD" />
              <StatCell
                label="Attendance reliability"
                value={`${reliabilityPct}%`}
                sub={`${stats.noShowCount} no-show${stats.noShowCount === 1 ? "" : "s"}`}
              />
              <StatCell
                label="Last visit"
                value={stats.lastVisit ? new Date(stats.lastVisit).toLocaleDateString() : "—"}
              />
              <StatCell label="Dedicated staff" value={dedicatedStaff?.name ?? "—"} sub={dedicatedStaff?.role ?? undefined} />
            </div>

            {customer.notes && (
              <div className="flex items-start gap-3 bg-surface2 rounded p-4">
                <span className="material-symbols-outlined text-[20px] text-ink shrink-0">shield</span>
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-muted">
                    Special accommodations
                  </span>
                  <p className="text-[13px] text-ink mt-0.5">{customer.notes}</p>
                </div>
              </div>
            )}
          </Card>
        </Reveal>

        {nextSession && (
          <Reveal delay={0.05}>
            <Card className="relative overflow-hidden pl-7">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-ink" />
              <div className="flex items-center gap-3 flex-wrap">
                <Badge status={nextSession.status}>{nextSession.status.replace("_", "-")}</Badge>
                <span className="text-[13px] text-muted">
                  Next session:{" "}
                  <span className="text-ink font-medium">
                    {new Date(nextSession.start_at).toLocaleDateString(undefined, {
                      weekday: "long",
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </span>
                <span className="ml-auto font-display text-lg font-semibold text-ink">
                  ${((serviceById.get(nextSession.service_id)?.price_cents ?? 0) / 100).toFixed(2)}
                </span>
              </div>
              <div className="bg-surface2 rounded p-4 mt-4">
                <h3 className="font-display font-semibold text-ink">
                  {serviceById.get(nextSession.service_id)?.name ?? "Service"}
                </h3>
                <div className="flex items-center gap-3 flex-wrap mt-1.5 text-[13px] text-muted">
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">schedule</span>
                    {new Date(nextSession.start_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} –{" "}
                    {new Date(nextSession.end_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                  {staffById.get(nextSession.staff_id) && (
                    <>
                      <span className="text-border-strong">•</span>
                      <span>Lead: {staffById.get(nextSession.staff_id)!.name}</span>
                    </>
                  )}
                </div>
              </div>
            </Card>
          </Reveal>
        )}

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[11px] uppercase tracking-wider font-semibold text-muted">
              Historical engagement archive
            </h2>
            <span className="text-[11px] text-muted">
              {pastBookings.length} record{pastBookings.length === 1 ? "" : "s"}
            </span>
          </div>

          <StaggerGroup className="flex flex-col gap-2.5">
            {pastBookings.map((b) => {
              const service = serviceById.get(b.service_id);
              const start = new Date(b.start_at);
              return (
                <StaggerItem key={b.id}>
                  <Card className="flex items-center gap-4 hover-lift">
                    <div className="w-12 shrink-0 text-center bg-surface2 rounded py-1.5">
                      <div className="text-[10px] uppercase tracking-wider text-muted font-semibold">
                        {start.toLocaleDateString(undefined, { month: "short" })}
                      </div>
                      <div className="font-display text-lg font-semibold text-ink leading-none">{start.getDate()}</div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="font-display font-semibold text-ink truncate">{service?.name ?? "Service"}</h3>
                        <Badge status={b.status}>{b.status.replace("_", "-")}</Badge>
                      </div>
                      <div className="text-[13px] text-muted mt-0.5 truncate">
                        {start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        {service && ` · ${service.duration_minutes} min`}
                        {staffById.get(b.staff_id) && ` · ${staffById.get(b.staff_id)!.name}`}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-display font-semibold text-ink">
                        ${((service?.price_cents ?? 0) / 100).toFixed(2)}
                      </div>
                      <div className="text-[11px] text-muted uppercase tracking-wider">
                        {b.payment_status.replace("_", " ")}
                      </div>
                    </div>
                  </Card>
                </StaggerItem>
              );
            })}
          </StaggerGroup>

          {pastBookings.length === 0 && (
            <Card>
              <p className="text-sm text-muted">No past bookings yet.</p>
            </Card>
          )}
        </div>
      </div>
    </SectionBackground>
  );
}

function StatCell({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] uppercase tracking-wider text-muted font-semibold">{label}</span>
      <span className="font-display text-lg font-semibold text-ink mt-1 truncate">{value}</span>
      {sub && <span className="text-[11px] text-muted truncate">{sub}</span>}
    </div>
  );
}
