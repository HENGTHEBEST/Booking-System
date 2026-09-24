import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { createService, deleteService } from "./actions";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { ServiceForm } from "@/components/dashboard/ServiceForm";
import type { Service, Booking } from "@/lib/types/database";
import { Reveal } from "@/components/motion/Reveal";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";
import { SectionBackground } from "@/components/ui/PageBackground";

export default async function ServicesPage() {
  const business = await getCurrentBusiness();
  if (!business) redirect("/login");
  const supabase = await createServerClient();

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [{ data: services }, { data: monthBookings }] = await Promise.all([
    supabase.from("services").select("*").eq("business_id", business.id).order("created_at"),
    supabase
      .from("bookings")
      .select("service_id")
      .eq("business_id", business.id)
      .gte("start_at", monthStart.toISOString())
      .neq("status", "cancelled"),
  ]);

  const bookingCountByService = new Map<string, number>();
  for (const b of (monthBookings as Pick<Booking, "service_id">[] | null) ?? []) {
    bookingCountByService.set(b.service_id, (bookingCountByService.get(b.service_id) ?? 0) + 1);
  }

  const servicesList = (services as Service[] | null) ?? [];
  const topServiceId = [...bookingCountByService.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];

  return (
    <SectionBackground pattern={2} tint={false} opacity={0.12} className="-m-8 p-8">
      <div className="flex flex-col gap-8">
        <PageHeader
          eyebrow="Catalogue & protocols"
          tag={`${servicesList.length} offerings`}
          title="Services & Offerings"
          description="Configure the treatments, bespoke sessions, and private bookings clients can schedule online. Adjust buffer cadence and payment guarantees."
          actions={
            <div className="flex items-center gap-2 px-3 py-1.5 bg-surface border border-border rounded text-ink">
              <span className="material-symbols-outlined text-[18px]">sync_alt</span>
              <span className="text-[13px] font-medium">Calendar sync active</span>
            </div>
          }
        />

        <div className="grid grid-cols-12 gap-8 items-start">
          <div className="col-span-12 lg:col-span-7 flex flex-col gap-4">
            <div className="flex items-center gap-2 px-1">
              <h2 className="font-display text-lg font-semibold text-ink">Active catalogue</h2>
              <span className="text-[11px] px-2 py-0.5 bg-surface2 text-muted rounded-full font-semibold uppercase tracking-wider">
                {servicesList.length} active
              </span>
            </div>

            <StaggerGroup className="flex flex-col gap-3.5">
              {servicesList.map((s) => (
                <StaggerItem key={s.id}>
                  <Card className="relative overflow-hidden flex flex-col gap-4 hover-lift pl-7">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-ink" />
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex flex-col gap-1 min-w-0">
                        <div className="flex items-center gap-2.5">
                          <h3 className="font-display font-semibold text-ink truncate">{s.name}</h3>
                          {s.id === topServiceId && (
                            <span className="text-[10px] uppercase tracking-wider bg-ink text-white px-2 py-0.5 rounded-full shrink-0">
                              Signature
                            </span>
                          )}
                        </div>
                        {s.description && <p className="text-sm text-muted line-clamp-1">{s.description}</p>}
                      </div>
                      <div className="flex flex-col items-end shrink-0">
                        <span className="font-display text-xl font-semibold text-ink">
                          ${(s.price_cents / 100).toFixed(2)}
                        </span>
                        <span className="text-[11px] text-muted">per session</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-surface2 p-3 rounded">
                      <MetricCell icon="schedule" label="Duration" value={`${s.duration_minutes} mins`} />
                      <MetricCell icon="timelapse" label="Buffer turnover" value={`${s.buffer_minutes} mins`} />
                      <MetricCell
                        icon="lock"
                        label="Reservation"
                        value={s.deposit_cents > 0 ? `$${(s.deposit_cents / 100).toFixed(2)} deposit` : "No deposit"}
                      />
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="flex items-center gap-1.5 text-[11px] text-muted">
                        <span className="w-1.5 h-1.5 rounded-full bg-ink" />
                        Booked {bookingCountByService.get(s.id) ?? 0} times this month
                      </span>
                      <form action={deleteService.bind(null, s.id)}>
                        <Button variant="ghost" type="submit" className="flex items-center gap-1.5 text-muted">
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                          Remove
                        </Button>
                      </form>
                    </div>
                  </Card>
                </StaggerItem>
              ))}
              {servicesList.length === 0 && (
                <Card>
                  <p className="text-sm text-muted">
                    No services yet — add your first offering to open up online booking.
                  </p>
                </Card>
              )}
            </StaggerGroup>

            <div className="flex items-center gap-3 bg-surface2 p-4 rounded">
              <span className="material-symbols-outlined text-[20px] text-muted">info</span>
              <p className="text-[13px] text-muted">
                Buffer turnover automatically locks the following calendar slot for cleanup and reset.
              </p>
            </div>
          </div>

          <Reveal delay={0.15} className="col-span-12 lg:col-span-5 lg:sticky lg:top-24">
            <Card className="flex flex-col gap-5">
              <div className="flex flex-col gap-1">
                <span className="text-[11px] uppercase tracking-wider text-muted font-semibold">New entry</span>
                <h2 className="font-display text-xl font-semibold text-ink">Add new service</h2>
              </div>
              <ServiceForm action={createService} />
            </Card>
          </Reveal>
        </div>
      </div>
    </SectionBackground>
  );
}

function MetricCell({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] text-muted uppercase tracking-wider">{label}</span>
      <span className="flex items-center gap-1.5 mt-0.5">
        <span className="material-symbols-outlined text-[16px] text-ink">{icon}</span>
        <span className="text-[13px] font-medium text-ink">{value}</span>
      </span>
    </div>
  );
}
