import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { createStaff } from "./actions";
import { summarizeWeeklyHours } from "@/lib/working-hours";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import Link from "next/link";
import type { Staff } from "@/lib/types/database";

export default async function StaffPage() {
  const business = await getCurrentBusiness();
  const supabase = await createServerClient();
  const { data: staff } = await supabase
    .from("staff")
    .select("*")
    .eq("business_id", business!.id);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl">Staff</h1>
      <div className="grid grid-cols-2 gap-4">
        {(staff as Staff[] | null)?.map((s) => (
          <Link key={s.id} href={`/dashboard/staff/${s.id}`}>
            <Card className="hover:bg-surface">
              <div className="font-medium">{s.name}</div>
              <div className="text-sm text-muted">{s.role}</div>
              <div className="text-xs text-muted mt-1">{summarizeWeeklyHours(s.working_hours)}</div>
              <div className="text-xs text-muted mt-2">
                {s.telegram_chat_id ? "Telegram linked" : "Telegram not linked"}
              </div>
            </Card>
          </Link>
        ))}
      </div>
      <Card>
        <form action={createStaff} className="grid grid-cols-2 gap-3">
          <Input name="name" placeholder="Staff name" required />
          <Input name="role" placeholder="Role" />
          <Button type="submit">Add staff</Button>
        </form>
      </Card>
    </div>
  );
}
