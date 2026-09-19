import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentBusiness } from "@/lib/current-business";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const business = await getCurrentBusiness();
  if (!business) redirect("/login");

  return (
    <div className="flex min-h-screen">
      <nav className="w-56 border-r border-border p-4 flex flex-col gap-2">
        <div className="font-display text-lg mb-4">{business.name}</div>
        <Link href="/dashboard/calendar" className="text-sm hover:underline">Calendar</Link>
        <Link href="/dashboard/services" className="text-sm hover:underline">Services</Link>
        <Link href="/dashboard/staff" className="text-sm hover:underline">Staff</Link>
        <Link href="/dashboard/customers" className="text-sm hover:underline">Customers</Link>
        <Link href="/dashboard/settings" className="text-sm hover:underline">Settings</Link>
      </nav>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
