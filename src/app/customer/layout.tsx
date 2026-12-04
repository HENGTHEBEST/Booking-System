import Link from "next/link";
import Image from "next/image";
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentCustomer } from "@/lib/current-customer";
import { SignOutButton } from "@/components/auth/SignOutButton";

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerClient();
  const { data: userData } = await supabase.auth.getUser();
  const customer = await getCurrentCustomer();
  const displayName = customer?.name ?? (userData.user?.user_metadata?.name as string | undefined);

  return (
    <div className="min-h-screen">
      <nav className="sticky top-0 z-40 flex items-center justify-between border-b border-border/60 bg-cream-surface/95 backdrop-blur-xl px-6 py-4">
        <Link href="/customer/marketplace">
          <Image src="/images/bookora-logo.png" alt="Bookora" width={772} height={485} className="h-9 w-auto" />
        </Link>
        <div className="flex items-center gap-6 text-sm">
          <Link href="/customer/marketplace" className="hover:underline">Marketplace</Link>
          <Link href="/customer/bookings" className="hover:underline">My Bookings</Link>
          <Link href="/customer/account" className="hover:underline">Account</Link>
          {userData.user ? (
            <>
              <span className="text-muted">{displayName ?? "Account"}</span>
              <SignOutButton />
            </>
          ) : (
            <Link href="/login" className="hover:underline">Log in</Link>
          )}
        </div>
      </nav>
      <main>{children}</main>
    </div>
  );
}
