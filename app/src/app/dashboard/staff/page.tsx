import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { createStaff } from "./actions";
import { summarizeWeeklyHours, totalWeeklyHours } from "@/lib/working-hours";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/dashboard/PageHeader";
import Link from "next/link";
import type { Staff, Booking, Service } from "@/lib/types/database";
import { Reveal } from "@/components/motion/Reveal";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";
import { SectionBackground } from "@/components/ui/PageBackground";

function Avatar({ staff }: { staff: Staff }) {
  if (staff.photo_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- arbitrary owner-provided URL, can't be allow-listed for next/image
      <img
        src={staff.photo_url}
        alt={staff.name}
        className="w-12 h-12 rounded-full object-cover shrink-0"
      />
    );
  }
  return (
    <div className="w-12 h-12 rounded-full bg-ink text-white flex items-center justify-center text-sm font-semibold shrink-0">
      {staff.name.slice(0, 1).toUpperCase()}
    </div>
  );
}

export default async function StaffPage() {
  const business = await getCurrentBusiness();
  if (!business) redirect("/login");
  const supabase = await createServerClient();

  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  weekStart.setHours(0, 0, 0, 0);
  const todayStr = new Date().toISOString().slice(0, 10);

  const [{ data: staff }, { data: weekBookings }, { data: services }] = await Promise.all([
    supabase.from("staff").select("*").eq("business_id", business.id),
    supabase
      .from("bookings")
      .select("*")
      .eq("business_id", business.id)
      .gte("start_at", weekStart.toISOString())
      .neq("status", "cancelled"),
    supabase.from("services").select("*").eq("business_id", business.id),
  ]);

  const staffList = (staff as Staff[] | null) ?? [];
  const bookings = (weekBookings as Booking[]) ?? [];
  const priceByService = new Map(((services as Service[]) ?? []).map((s) => [s.id, s.price_cents]));

  const totalPractitioners = staffList.length;
  const telegramLinked = staffList.filter((s) => s.telegram_chat_id).length;
  const totalWeeklyAvailability = staffList.reduce((sum, s) => sum + totalWeeklyHours(s.working_hours), 0);

  return (
    <SectionBackground pattern={3} tint={false} opacity={0.12} className="-m-8 p-8">
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Management"
        tag={`${staffList.length} on roster`}
        title="Staff & Practitioners"
        description="Manage team members, schedules, and Telegram dispatch alerts."
      />

      <StaggerGroup className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StaggerItem>
          <Card className="h-full">
            <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">Total practitioners</div>
            <div className="font-display text-3xl font-semibold mt-1">{totalPractitioners}</div>
            <div className="text-[11px] text-muted mt-1.5">Active team</div>
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card className="h-full">
            <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">Telegram linked</div>
            <div className="font-display text-3xl font-semibold mt-1">
              {telegramLinked}<span className="text-lg text-muted">/{totalPractitioners || 0}</span>
            </div>
            <div className="text-[11px] text-muted mt-1.5">Instant dispatch connected</div>
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card className="h-full">
            <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">Weekly availability</div>
            <div className="font-display text-3xl font-semibold mt-1">{totalWeeklyAvailability}<span className="text-lg text-muted"> hrs</span></div>
            <div className="text-[11px] text-muted mt-1.5">
              {totalPractitioners > 0 ? Math.round(totalWeeklyAvailability / totalPractitioners) : 0}h avg / practitioner
            </div>
          </Card>
        </StaggerItem>
      </StaggerGroup>

      <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {staffList.map((s) => {
          const staffBookings = bookings.filter((b) => b.staff_id === s.id);
          const todaysQueue = staffBookings.filter((b) => b.start_at.slice(0, 10) === todayStr).length;
          const weekGrossCents = staffBookings.reduce((sum, b) => sum + (priceByService.get(b.service_id) ?? 0), 0);
          return (
            <StaggerItem key={s.id}>
              <Card className="hover-lift flex flex-col gap-4">
                <Link href={`/dashboard/staff/${s.id}`} className="flex items-start gap-3">
                  <Avatar staff={s} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="font-medium truncate">{s.name}</div>
                      {s.role && (
                        <span className="text-[10px] uppercase tracking-wider font-semibold bg-surface2 px-2 py-0.5 rounded-full shrink-0">
                          {s.role}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted mt-1">{summarizeWeeklyHours(s.working_hours)}</div>
                    <div className="text-xs text-muted mt-1 flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${s.telegram_chat_id ? "bg-ink" : "bg-border-strong"}`} />
                      {s.telegram_chat_id ? "Telegram linked · instant dispatch" : "Telegram not linked"}
                    </div>
                  </div>
                </Link>
                <div className="grid grid-cols-2 gap-2 bg-surface2 rounded p-3">
                  <div>
                    <div className="text-[10px] text-muted uppercase tracking-wider">Today&apos;s queue</div>
                    <div className="text-sm font-semibold mt-0.5">{todaysQueue} booking{todaysQueue === 1 ? "" : "s"}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted uppercase tracking-wider">Week gross</div>
                    <div className="text-sm font-semibold mt-0.5">${(weekGrossCents / 100).toFixed(2)}</div>
                  </div>
                </div>
                <Link href={`/dashboard/staff/${s.id}`}>
                  <Button variant="secondary" className="w-full">Edit profile & hours</Button>
                </Link>
              </Card>
            </StaggerItem>
          );
        })}
      </StaggerGroup>

      <Reveal delay={0.1}>
        <Card>
          <h2 className="font-display text-lg font-semibold mb-4">Onboard new staff member</h2>
          <form action={createStaff} className="grid grid-cols-2 gap-3">
            <Input name="name" placeholder="Staff name" required />
            <Input name="role" placeholder="Role" />
            <Input name="photo_url" placeholder="Photo URL (optional)" className="col-span-2" />
            <Button type="submit" className="col-span-2">Add staff</Button>
          </form>
        </Card>
      </Reveal>
    </div>
    </SectionBackground>
  );
}
