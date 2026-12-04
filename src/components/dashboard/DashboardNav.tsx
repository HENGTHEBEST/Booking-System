"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";

const ITEMS = [
  { href: "/dashboard/calendar", label: "Calendar" },
  { href: "/dashboard/services", label: "Services" },
  { href: "/dashboard/staff", label: "Staff" },
  { href: "/dashboard/customers", label: "Customers" },
];

export function DashboardNav() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1 px-3 mt-2">
      {ITEMS.map((item) => {
        const active = pathname?.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={clsx(
              "px-3 py-2.5 rounded text-sm transition-colors",
              active ? "bg-surface text-ink font-semibold" : "text-muted hover:text-ink hover:bg-surface"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
