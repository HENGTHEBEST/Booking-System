import Link from "next/link";
import { getCurrentCustomer } from "@/lib/current-customer";

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  const customer = await getCurrentCustomer();

  return (
    <div className="min-h-screen">
      <nav className="flex items-center justify-between border-b border-border px-6 py-4">
        <Link href="/customer/marketplace" className="font-display text-lg">
          Aptly
        </Link>
        <div className="flex items-center gap-6 text-sm">
          <Link href="/customer/marketplace" className="hover:underline">Marketplace</Link>
          <Link href="/customer/bookings" className="hover:underline">My Bookings</Link>
          <Link href="/customer/account" className="hover:underline">Account</Link>
          {customer ? (
            <span className="text-muted">{customer.name}</span>
          ) : (
            <Link href="/customer/login" className="hover:underline">Log in</Link>
          )}
        </div>
      </nav>
      <main>{children}</main>
    </div>
  );
}
