import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { Card } from "@/components/ui/Card";
import Link from "next/link";
import type { Customer } from "@/lib/types/database";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";
import { SectionBackground } from "@/components/ui/PageBackground";

export default async function CustomersPage() {
  const business = await getCurrentBusiness();
  const supabase = await createServerClient();
  const { data: customers } = await supabase
    .from("customers")
    .select("*")
    .eq("business_id", business!.id)
    .order("created_at", { ascending: false });

  const customerList = (customers as Customer[] | null) ?? [];

  return (
    <SectionBackground pattern={4} tint={false} opacity={0.12} className="-m-8 p-8">
      <div className="flex flex-col gap-6">
        <h1 className="font-display text-2xl font-semibold">Customers</h1>
        <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {customerList.map((c) => (
            <StaggerItem key={c.id}>
              <Link href={`/dashboard/customers/${c.id}`}>
                <Card className="hover:border-border-strong transition-colors flex items-center gap-3 hover-lift">
                  <div className="w-10 h-10 rounded-full bg-ink text-white flex items-center justify-center text-sm font-semibold shrink-0">
                    {c.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium truncate">{c.name}</div>
                    <div className="text-sm text-muted truncate">{c.email}</div>
                  </div>
                </Card>
              </Link>
            </StaggerItem>
          ))}
          {customerList.length === 0 && (
            <p className="text-sm text-muted">No customers yet — they&apos;ll show up here after their first booking.</p>
          )}
        </StaggerGroup>
      </div>
    </SectionBackground>
  );
}
