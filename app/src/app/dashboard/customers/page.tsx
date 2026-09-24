import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentBusiness } from "@/lib/current-business";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/dashboard/PageHeader";
import Link from "next/link";
import type { Customer } from "@/lib/types/database";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";
import { SectionBackground } from "@/components/ui/PageBackground";

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export default async function CustomersPage() {
  const business = await getCurrentBusiness();
  if (!business) redirect("/login");
  const supabase = await createServerClient();
  const { data: customers } = await supabase
    .from("customers")
    .select("*")
    .eq("business_id", business.id)
    .order("created_at", { ascending: false });

  const customerList = (customers as Customer[] | null) ?? [];

  return (
    <SectionBackground pattern={4} tint={false} opacity={0.12} className="-m-8 p-8">
      <div className="flex flex-col gap-8">
        <PageHeader
          eyebrow="Client relations"
          tag={`${customerList.length} on file`}
          title="Customer Directory"
          description="Every client who has booked with you, with their history, spend, and attendance record one click away."
        />

        <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {customerList.map((c) => (
            <StaggerItem key={c.id}>
              <Link href={`/dashboard/customers/${c.id}`} className="block h-full">
                <Card className="h-full hover:border-border-strong transition-colors flex items-center gap-3 hover-lift">
                  <div className="w-11 h-11 rounded-full bg-ink text-white flex items-center justify-center text-sm font-semibold shrink-0">
                    {initials(c.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-ink truncate">{c.name}</div>
                    <div className="text-[13px] text-muted truncate">{c.email}</div>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-muted shrink-0">chevron_right</span>
                </Card>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGroup>

        {customerList.length === 0 && (
          <Card>
            <p className="text-sm text-muted">
              No customers yet — they&apos;ll show up here after their first booking.
            </p>
          </Card>
        )}
      </div>
    </SectionBackground>
  );
}
