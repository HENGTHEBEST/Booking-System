import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { Card } from "@/components/ui/Card";
import Link from "next/link";
import type { Customer } from "@/lib/types/database";

export default async function CustomersPage() {
  const business = await getCurrentBusiness();
  const supabase = await createServerClient();
  const { data: customers } = await supabase
    .from("customers")
    .select("*")
    .eq("business_id", business!.id)
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-2xl">Customers</h1>
      {(customers as Customer[] | null)?.map((c) => (
        <Link key={c.id} href={`/dashboard/customers/${c.id}`}>
          <Card className="hover:bg-surface">
            <div className="font-medium">{c.name}</div>
            <div className="text-sm text-muted">{c.email}</div>
          </Card>
        </Link>
      ))}
    </div>
  );
}
