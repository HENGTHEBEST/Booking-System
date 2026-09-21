import { createServerClient } from "@/lib/supabase/server";
import { computeCustomerStats } from "@/lib/customer-stats";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Booking, Service } from "@/lib/types/database";

export default async function CustomerProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createServerClient();
  const { data: customer } = await supabase.from("customers").select("*").eq("id", id).single();
  if (!customer) notFound();
  const { data: bookings } = await supabase
    .from("bookings")
    .select("*")
    .eq("customer_id", id)
    .order("start_at", { ascending: false });

  const bookingList = (bookings as Booking[]) ?? [];
  const stats = computeCustomerStats(bookingList);

  const { data: services } = await supabase.from("services").select("*").eq("business_id", customer.business_id);
  const serviceById = new Map(((services as Service[] | null) ?? []).map((s) => [s.id, s]));
  const totalSpendCents = bookingList
    .filter((b) => b.status === "completed")
    .reduce((sum, b) => sum + (serviceById.get(b.service_id)?.price_cents ?? 0), 0);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/dashboard/customers" className="text-xs text-muted hover:underline">
          ← Back to Customers
        </Link>
        <h1 className="font-display text-2xl font-semibold mt-1">{customer.name}</h1>
        <p className="text-sm text-muted">{customer.email}</p>
      </div>
      <Card className="grid grid-cols-3 gap-6">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">Total spend</div>
          <div className="font-display text-2xl font-semibold mt-1">${(totalSpendCents / 100).toFixed(2)}</div>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">No-shows</div>
          <div className="font-display text-2xl font-semibold mt-1">{stats.noShowCount}</div>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-wider text-muted font-semibold">Last visit</div>
          <div className="font-display text-2xl font-semibold mt-1">
            {stats.lastVisit ? new Date(stats.lastVisit).toLocaleDateString() : "—"}
          </div>
        </div>
      </Card>
      <div className="flex flex-col gap-2">
        <h2 className="font-medium text-sm text-muted uppercase tracking-wider">Booking history</h2>
        {bookingList.map((b) => (
          <Card key={b.id} className="flex justify-between items-center">
            <div>
              <div className="text-sm font-medium">{serviceById.get(b.service_id)?.name}</div>
              <div className="text-xs text-muted">{new Date(b.start_at).toLocaleString()}</div>
            </div>
            <Badge status={b.status}>{b.status}</Badge>
          </Card>
        ))}
        {bookingList.length === 0 && <p className="text-sm text-muted">No bookings yet.</p>}
      </div>
    </div>
  );
}
