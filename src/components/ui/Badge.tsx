import { clsx } from "clsx";
import type { BookingStatus } from "@/lib/types/database";

const styles: Record<BookingStatus, string> = {
  confirmed: "bg-ink text-white border border-ink",
  pending: "bg-surface2 text-ink border border-border",
  completed: "bg-bg text-muted border border-border",
  cancelled: "bg-transparent text-muted border border-dashed border-border-strong",
  no_show: "bg-danger text-white border border-danger",
};

export function Badge({
  status,
  children,
}: {
  status: BookingStatus;
  children: React.ReactNode;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-medium",
        styles[status]
      )}
    >
      {children}
    </span>
  );
}
