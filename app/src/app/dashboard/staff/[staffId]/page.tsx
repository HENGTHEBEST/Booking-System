import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { updateStaffProfile, updateStaffDay, addBlockedDate } from "./actions";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Staff, Booking, Service } from "@/lib/types/database";
import { SectionBackground } from "@/components/ui/PageBackground";

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

export default async function StaffDetailPage({ params }: { params: Promise<{ staffId: string }> }) {
  const { staffId } = await params;
  const business = await getCurrentBusiness();
  if (!business) redirect("/login");
  const supabase = await createServerClient();

  const todayStart = new Date().toISOString().slice(0, 10) + "T00:00:00Z";

  const [{ data: staffRow }, { data: upcomingBookings }, { data: services }] = await Promise.all([
    supabase.from("staff").select("*").eq("id", staffId).eq("business_id", business.id).maybeSingle(),
    supabase
      .from("bookings")
      .select("*")
      .eq("staff_id", staffId)
      .gte("start_at", todayStart)
      .neq("status", "cancelled")
      .order("start_at"),
    supabase.from("services").select("*").eq("business_id", business.id),
  ]);
  if (!staffRow) notFound();
  const staff = staffRow as Staff;
  const serviceById = new Map(((services as Service[] | null) ?? []).map((s) => [s.id, s]));

  const bookings = (upcomingBookings as Booking[] | null) ?? [];
  const todayStr = new Date().toISOString().slice(0, 10);
  const todaysBookings = bookings.filter((b) => b.start_at.slice(0, 10) === todayStr);

  return (
    <SectionBackground pattern={3} tint={false} opacity={0.12} className="-m-8 p-8">
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/dashboard/staff" className="text-xs text-muted hover:underline">
          ← Back to Staff
        </Link>
        <h1 className="font-display text-2xl font-semibold mt-1">{staff.name}</h1>
      </div>

      <div className="grid grid-cols-12 gap-6 items-start">
        <div className="col-span-12 lg:col-span-7 flex flex-col gap-6">
          <Card className="flex flex-col gap-4">
            <h2 className="font-medium">Profile</h2>
            <form action={updateStaffProfile.bind(null, staffId)} className="grid grid-cols-2 gap-3">
              <Input name="name" defaultValue={staff.name} placeholder="Name" required />
              <Input name="role" defaultValue={staff.role ?? ""} placeholder="Role" />
              <Input
                name="photo_url"
                defaultValue={staff.photo_url ?? ""}
                placeholder="Photo URL (optional)"
                className="col-span-2"
              />
              <textarea
                name="bio"
                defaultValue={staff.bio ?? ""}
                placeholder="Bio (shown to customers)"
                className="col-span-2 rounded border border-border px-3 py-2 text-sm"
              />
              <Button type="submit" className="col-span-2">Save profile</Button>
            </form>
          </Card>

          <Card className="flex flex-col gap-3">
            <h2 className="font-medium">Weekly hours</h2>
            {DAYS.map((day) => {
              const hours = staff.working_hours[day];
              return (
                <form
                  key={day}
                  action={async (formData: FormData) => {
                    "use server";
                    await updateStaffDay(
                      staffId,
                      day,
                      formData.get("enabled") === "on",
                      String(formData.get("start") ?? "09:00"),
                      String(formData.get("end") ?? "17:00")
                    );
                  }}
                  className="flex items-center gap-3 text-sm"
                >
                  <span className="w-24 capitalize">{day}</span>
                  <input type="checkbox" name="enabled" defaultChecked={Boolean(hours)} />
                  <Input type="time" name="start" defaultValue={hours?.start ?? "09:00"} className="w-28" />
                  <Input type="time" name="end" defaultValue={hours?.end ?? "17:00"} className="w-28" />
                  <Button type="submit" variant="secondary">Save</Button>
                </form>
              );
            })}
          </Card>

          <Card className="flex flex-col gap-3">
            <h2 className="font-medium">Blocked dates</h2>
            <div className="flex flex-wrap gap-2 text-sm">
              {staff.days_off.map((d) => (
                <span key={d} className="border border-border rounded px-2 py-1">{d}</span>
              ))}
              {staff.days_off.length === 0 && <span className="text-muted text-sm">None set</span>}
            </div>
            <form action={addBlockedDate.bind(null, staffId)} className="flex gap-2">
              <Input type="date" name="date" required />
              <Button type="submit" variant="secondary">Add blocked date</Button>
            </form>
          </Card>
        </div>

        <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">
          <Card className="flex flex-col gap-3">
            <h2 className="font-medium">
              Today ({todaysBookings.length} session{todaysBookings.length === 1 ? "" : "s"})
            </h2>
            <div className="flex flex-col gap-2">
              {todaysBookings.map((b) => (
                <div key={b.id} className="flex justify-between text-sm border border-border rounded p-2">
                  <span>
                    {new Date(b.start_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} ·{" "}
                    {serviceById.get(b.service_id)?.name}
                  </span>
                  <Badge status={b.status}>{b.status}</Badge>
                </div>
              ))}
              {todaysBookings.length === 0 && <p className="text-sm text-muted">Nothing scheduled today.</p>}
            </div>
          </Card>

          <Card className="flex flex-col gap-3">
            <h2 className="font-medium">Upcoming</h2>
            <div className="flex flex-col gap-2">
              {bookings.map((b) => (
                <div key={b.id} className="flex justify-between text-sm border border-border rounded p-2">
                  <span>
                    {new Date(b.start_at).toLocaleString()} · {serviceById.get(b.service_id)?.name}
                  </span>
                  <Badge status={b.status}>{b.status}</Badge>
                </div>
              ))}
              {bookings.length === 0 && <p className="text-sm text-muted">No upcoming bookings.</p>}
            </div>
          </Card>
        </div>
      </div>
    </div>
    </SectionBackground>
  );
}
