import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { createStaff } from "./actions";
import { summarizeWeeklyHours } from "@/lib/working-hours";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import Link from "next/link";
import type { Staff } from "@/lib/types/database";
import { Reveal } from "@/components/motion/Reveal";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";

function Avatar({ staff }: { staff: Staff }) {
  if (staff.photo_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- arbitrary owner-provided URL, can't be allow-listed for next/image
      <img
        src={staff.photo_url}
        alt={staff.name}
        className="w-10 h-10 rounded-full object-cover shrink-0"
      />
    );
  }
  return (
    <div className="w-10 h-10 rounded-full bg-ink text-white flex items-center justify-center text-sm font-semibold shrink-0">
      {staff.name.slice(0, 1).toUpperCase()}
    </div>
  );
}

export default async function StaffPage() {
  const business = await getCurrentBusiness();
  const supabase = await createServerClient();
  const { data: staff } = await supabase
    .from("staff")
    .select("*")
    .eq("business_id", business!.id);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-semibold">Staff</h1>
      <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {(staff as Staff[] | null)?.map((s) => (
          <StaggerItem key={s.id}>
            <Link href={`/dashboard/staff/${s.id}`}>
              <Card className="hover:border-border-strong transition-colors flex items-start gap-3 hover-lift">
                <Avatar staff={s} />
                <div className="min-w-0">
                  <div className="font-medium truncate">{s.name}</div>
                  <div className="text-sm text-muted">{s.role}</div>
                  <div className="text-xs text-muted mt-1">{summarizeWeeklyHours(s.working_hours)}</div>
                  <div className="text-xs text-muted mt-1">
                    {s.telegram_chat_id ? "Telegram linked" : "Telegram not linked"}
                  </div>
                </div>
              </Card>
            </Link>
          </StaggerItem>
        ))}
      </StaggerGroup>
      <Reveal delay={0.1}>
        <Card>
          <form action={createStaff} className="grid grid-cols-2 gap-3">
            <Input name="name" placeholder="Staff name" required />
            <Input name="role" placeholder="Role" />
            <Input name="photo_url" placeholder="Photo URL (optional)" className="col-span-2" />
            <Button type="submit" className="col-span-2">Add staff</Button>
          </form>
        </Card>
      </Reveal>
    </div>
  );
}
