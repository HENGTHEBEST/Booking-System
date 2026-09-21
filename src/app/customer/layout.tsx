import Link from "next/link";
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentCustomer } from "@/lib/current-customer";

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerClient();
  const { data: userData } = await supabase.auth.getUser();
  const customer = await getCurrentCustomer();
  const displayName = customer?.name ?? (userData.user?.user_metadata?.name as string | undefined);

  return (
    <div className="min-h-screen">
      <nav className="flex items-center justify-between border-b border-border px-6 py-4">
        <Link href="/customer/marketplace" className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- next/image blocks SVG optimization by default */}
          <img src="/images/aptly-logo.svg" alt="Aptly" width={28} height={28} className="rounded" />
          <span className="font-display font-bold text-lg">Aptly</span>
        </Link>
        <div className="flex items-center gap-6 text-sm">
          <Link href="/customer/marketplace" className="hover:underline">Marketplace</Link>
          <Link href="/customer/bookings" className="hover:underline">My Bookings</Link>
          <Link href="/customer/account" className="hover:underline">Account</Link>
          {userData.user ? (
            <span className="text-muted">{displayName ?? "Account"}</span>
          ) : (
            <Link href="/login" className="hover:underline">Log in</Link>
          )}
        </div>
      </nav>
      <main>{children}</main>
    </div>
  );
}
