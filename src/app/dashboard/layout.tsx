import { redirect } from "next/navigation";
import Image from "next/image";
import { getCurrentBusiness } from "@/lib/current-business";
import { createServerClient } from "@/lib/supabase/server";
import { getIndustryTemplate } from "@/lib/industry-templates";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { PageBackground } from "@/components/ui/PageBackground";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const business = await getCurrentBusiness();
  if (!business) redirect("/login");

  const supabase = await createServerClient();
  const todayStr = new Date().toISOString().slice(0, 10);
  const { count: todaysBookingCount } = await supabase
    .from("bookings")
    .select("*", { count: "exact", head: true })
    .eq("business_id", business.id)
    .gte("start_at", `${todayStr}T00:00:00Z`)
    .lte("start_at", `${todayStr}T23:59:59Z`)
    .neq("status", "cancelled");

  const template = getIndustryTemplate(business.industry_template);
  const today = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

  return (
    <div className="min-h-screen bg-bg">
      <PageBackground pattern={2} side="right" opacity={0.16} />
      <aside className="fixed left-0 top-0 h-full w-64 bg-surface2 z-50 flex flex-col justify-between border-r border-border">
        <div className="flex flex-col">
          <div className="p-4 flex flex-col gap-3">
            <div className="pb-1">
              <Image src="/images/bookora-logo.png" alt="Bookora" width={772} height={485} className="h-8 w-auto" />
            </div>
            <div className="px-3 py-2.5 bg-surface rounded">
              <div className="text-sm font-medium truncate">{business.name}</div>
              <div className="text-xs text-muted uppercase tracking-wide">{template.label}</div>
            </div>
          </div>
          <DashboardNav />
        </div>
      </aside>
      <header className="fixed top-0 left-64 right-0 h-16 bg-bg/90 backdrop-blur-xl border-b border-border z-40 flex items-center justify-between px-8">
        <span className="text-sm text-muted font-medium">{today}</span>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 bg-surface2 rounded">
            <span className="w-2 h-2 rounded-full bg-ink" />
            <span className="text-xs uppercase tracking-wider font-semibold">
              {todaysBookingCount ?? 0} booking{todaysBookingCount === 1 ? "" : "s"} today
            </span>
          </div>
          <SignOutButton />
        </div>
      </header>
      <main className="pl-64 pt-16 min-h-screen">
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
