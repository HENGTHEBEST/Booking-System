import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { createService, deleteService } from "./actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import type { Service, Booking } from "@/lib/types/database";
import { Reveal } from "@/components/motion/Reveal";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";
import { SectionBackground } from "@/components/ui/PageBackground";

export default async function ServicesPage() {
  const business = await getCurrentBusiness();
  const supabase = await createServerClient();

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [{ data: services }, { data: monthBookings }] = await Promise.all([
    supabase.from("services").select("*").eq("business_id", business!.id).order("created_at"),
    supabase
      .from("bookings")
      .select("service_id")
      .eq("business_id", business!.id)
      .gte("start_at", monthStart.toISOString())
      .neq("status", "cancelled"),
  ]);

  const bookingCountByService = new Map<string, number>();
  for (const b of (monthBookings as Pick<Booking, "service_id">[] | null) ?? []) {
    bookingCountByService.set(b.service_id, (bookingCountByService.get(b.service_id) ?? 0) + 1);
  }

  const servicesList = (services as Service[] | null) ?? [];

  return (
    <SectionBackground pattern={2} tint={false} opacity={0.12} className="-m-8 p-8">
    <div className="grid grid-cols-12 gap-8 items-start">
      <div className="col-span-12 lg:col-span-7 flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <h1 className="font-display text-2xl font-semibold">Services</h1>
          <span className="text-xs px-2 py-0.5 bg-surface2 text-muted rounded-full font-semibold">
            {servicesList.length} active
          </span>
        </div>
        <StaggerGroup className="flex flex-col gap-3.5">
          {servicesList.map((s) => (
            <StaggerItem key={s.id}>
              <Card className="relative overflow-hidden flex flex-col gap-4 hover-lift">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-ink" />
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-1 min-w-0">
                    <h3 className="font-display font-semibold truncate">{s.name}</h3>
                    {s.description && (
                      <p className="text-sm text-muted line-clamp-1">{s.description}</p>
                    )}
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <span className="font-display text-xl font-semibold">${(s.price_cents / 100).toFixed(2)}</span>
                    <span className="text-xs text-muted">per session</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2 bg-surface2 p-3 rounded">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-muted uppercase tracking-wider">Duration</span>
                    <span className="text-sm font-medium mt-0.5">{s.duration_minutes} mins</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-muted uppercase tracking-wider">Buffer</span>
                    <span className="text-sm font-medium mt-0.5">{s.buffer_minutes} mins</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-muted uppercase tracking-wider">Deposit</span>
                    <span className="text-sm font-medium mt-0.5">
                      {s.deposit_cents > 0 ? `$${(s.deposit_cents / 100).toFixed(2)}` : "None"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-muted">
                    Booked {bookingCountByService.get(s.id) ?? 0} times this month
                  </span>
                  <form action={deleteService.bind(null, s.id)}>
                    <Button variant="ghost" type="submit">Remove</Button>
                  </form>
                </div>
              </Card>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>

      <Reveal delay={0.15} className="col-span-12 lg:col-span-5 sticky top-20">
        <Card className="flex flex-col gap-5">
          <h2 className="font-display text-lg font-semibold">Add a service</h2>
          <form action={createService} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] uppercase tracking-wider text-muted font-semibold">Name</label>
              <Input name="name" placeholder="e.g. Haircut" required />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] uppercase tracking-wider text-muted font-semibold">Description</label>
              <Input name="description" placeholder="Optional" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] uppercase tracking-wider text-muted font-semibold">Duration (min)</label>
                <Input name="duration_minutes" type="number" placeholder="45" required />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] uppercase tracking-wider text-muted font-semibold">Buffer (min)</label>
                <Input name="buffer_minutes" type="number" placeholder="15" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] uppercase tracking-wider text-muted font-semibold">Price ($)</label>
                <Input name="price" type="number" step="0.01" placeholder="45.00" required />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] uppercase tracking-wider text-muted font-semibold">Deposit ($)</label>
                <Input name="deposit" type="number" step="0.01" placeholder="0.00" />
              </div>
            </div>
            <Button type="submit" className="mt-1">Add service</Button>
          </form>
        </Card>
      </Reveal>
    </div>
    </SectionBackground>
  );
}
