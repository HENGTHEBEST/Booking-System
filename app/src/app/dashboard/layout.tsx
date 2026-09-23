import { redirect } from "next/navigation";
import Image from "next/image";
import { getCurrentBusiness } from "@/lib/current-business";
import { createServerClient } from "@/lib/supabase/server";
import { getIndustryTemplate } from "@/lib/industry-templates";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { SignOutButton } from "@/components/auth/SignOutButton";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const business = await getCurrentBusiness();
  if (!business) redirect("/login");

  const supabase = await createServerClient();
  const todayStr = new Date().toISOString().slice(0, 10);
  const [{ count: todaysBookingCount }, { data: userData }] = await Promise.all([
    supabase
      .from("bookings")
      .select("*", { count: "exact", head: true })
      .eq("business_id", business.id)
      .gte("start_at", `${todayStr}T00:00:00Z`)
      .lte("start_at", `${todayStr}T23:59:59Z`)
      .neq("status", "cancelled"),
    supabase.auth.getUser(),
  ]);

  const template = getIndustryTemplate(business.industry_template);
  const today = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  const ownerEmail = userData.user?.email ?? "";
  const ownerName = ownerEmail.split("@")[0].replace(/[._-]+/g, " ") || "Account";

  return (
    <div className="min-h-screen bg-bg text-ink">
      <aside className="fixed left-0 top-0 h-full w-64 bg-surface2 z-50 flex flex-col justify-between border-r border-border">
        <div className="flex flex-col">
          <div className="p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between pb-1">
              <Image src="/images/bookora-logo.png" alt="Bookora" width={772} height={485} className="h-8 w-auto" />
              <span className="text-[11px] uppercase tracking-wider font-semibold text-muted bg-surface3 px-2 py-0.5 rounded">
                Tenant
              </span>
            </div>
            <div className="px-3 py-2.5 bg-surface rounded border border-border">
              <div className="text-sm font-medium text-ink truncate">{business.name}</div>
              <div className="text-[11px] text-muted uppercase tracking-wide">{template.label}</div>
            </div>
          </div>
          <DashboardNav />
        </div>
        <div className="p-4">
          <div className="flex items-center gap-3 p-2.5 bg-surface rounded border border-border">
            <div className="w-8 h-8 rounded-full bg-ink flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-white text-[18px]">person</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[13px] font-semibold text-ink truncate capitalize">{ownerName}</span>
              <span className="text-[11px] text-muted uppercase tracking-wider">Proprietor</span>
            </div>
          </div>
        </div>
      </aside>
      <header className="fixed top-0 left-64 right-0 h-16 bg-bg/90 backdrop-blur-xl border-b border-border z-40 flex items-center justify-between px-8">
        <div className="flex items-center gap-3">
          <span className="text-[11px] uppercase tracking-wider font-semibold text-muted">Operations</span>
          <span className="text-border-strong">•</span>
          <span className="text-[13px] font-medium text-ink">{today}</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 bg-surface2 rounded">
            <span className="w-2 h-2 rounded-full bg-ink" />
            <span className="text-[11px] uppercase tracking-wider font-semibold text-ink">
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
