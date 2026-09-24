"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";

const ITEMS = [
  { href: "/dashboard/calendar", label: "Calendar", icon: "calendar_today" },
  { href: "/dashboard/services", label: "Services", icon: "spa" },
  { href: "/dashboard/staff", label: "Staff", icon: "badge" },
  { href: "/dashboard/customers", label: "Customers", icon: "group" },
  { href: "/dashboard/settings", label: "Settings", icon: "tune" },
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
            aria-current={active ? "page" : undefined}
            className={clsx(
              "flex items-center gap-3 px-3 py-2.5 rounded text-sm transition-colors",
              active
                ? "bg-ink text-white font-semibold"
                : "text-muted hover:text-ink hover:bg-surface2"
            )}
          >
            <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
