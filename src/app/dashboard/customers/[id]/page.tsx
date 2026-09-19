import { createServerClient } from "@/lib/supabase/server";
import { computeCustomerStats } from "@/lib/customer-stats";
import { Card } from "@/components/ui/Card";
import { notFound } from "next/navigation";
import type { Booking } from "@/lib/types/database";

export default async function CustomerProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createServerClient();
  const { data: customer } = await supabase.from("customers").select("*").eq("id", id).single();
  if (!customer) notFound();
  const { data: bookings } = await supabase.from("bookings").select("*").eq("customer_id", id).order("start_at", { ascending: false });

  const stats = computeCustomerStats((bookings as Booking[]) ?? []);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl">{customer.name}</h1>
      <Card className="flex gap-8">
        <div><div className="text-xs text-muted">No-shows</div><div className="text-lg">{stats.noShowCount}</div></div>
        <div><div className="text-xs text-muted">Last visit</div><div className="text-lg">{stats.lastVisit ? new Date(stats.lastVisit).toLocaleDateString() : "—"}</div></div>
      </Card>
      <div className="flex flex-col gap-2">
        {(bookings as Booking[] | null)?.map((b) => (
          <Card key={b.id}>{new Date(b.start_at).toLocaleString()} — {b.status}</Card>
        ))}
      </div>
    </div>
  );
}
