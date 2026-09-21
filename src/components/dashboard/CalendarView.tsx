"use client";
import { Badge } from "@/components/ui/Badge";
import { PaymentStatusToggle } from "@/components/booking/PaymentStatusToggle";
import { clsx } from "clsx";
import type { Booking } from "@/lib/types/database";

export type BookingAction = "confirm" | "cancel" | "no_show" | "complete";

const ACCENT_BY_STATUS: Record<Booking["status"], string> = {
  confirmed: "bg-ink",
  pending: "bg-border-strong",
  completed: "bg-border-strong",
  cancelled: "bg-border",
  no_show: "bg-danger",
};

export function groupBookingsByDay(bookings: Booking[]): Map<string, Booking[]> {
  const sorted = [...bookings].sort((a, b) => a.start_at.localeCompare(b.start_at));
  const map = new Map<string, Booking[]>();
  for (const b of sorted) {
    const day = b.start_at.slice(0, 10);
    map.set(day, [...(map.get(day) ?? []), b]);
  }
  return map;
}

export function CalendarView({
  bookings,
  serviceNames,
  customerNames,
  onAction,
}: {
  bookings: Booking[];
  serviceNames: Record<string, string>;
  customerNames: Record<string, string>;
  onAction: (bookingId: string, action: BookingAction) => void;
}) {
  const grouped = groupBookingsByDay(bookings);

  return (
    <div className="flex flex-col gap-8">
      {[...grouped.entries()].map(([day, dayBookings]) => (
        <div key={day}>
          <h3 className="text-xs uppercase tracking-wider text-muted font-semibold mb-3">
            {new Date(`${day}T00:00:00Z`).toLocaleDateString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </h3>
          <div className="flex flex-col gap-2.5">
            {dayBookings.map((b) => (
              <div
                key={b.id}
                className="relative overflow-hidden flex items-center justify-between bg-surface border border-border rounded-md p-4"
              >
                <div className={clsx("absolute left-0 top-0 bottom-0 w-1", ACCENT_BY_STATUS[b.status])} />
                <div>
                  <div className="text-sm font-medium">
                    {new Date(b.start_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · {serviceNames[b.service_id]}
                  </div>
                  <div className="text-xs text-muted mt-0.5">{customerNames[b.customer_id]}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge status={b.status}>{b.status}</Badge>
                  <PaymentStatusToggle bookingId={b.id} initialStatus={b.payment_status} />
                  <select
                    className="text-xs border border-border rounded px-2 py-1.5 bg-surface"
                    onChange={(e) => onAction(b.id, e.target.value as BookingAction)}
                    defaultValue=""
                  >
                    <option value="" disabled>Action</option>
                    <option value="confirm">Confirm</option>
                    <option value="complete">Complete</option>
                    <option value="no_show">No-show</option>
                    <option value="cancel">Cancel</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      {grouped.size === 0 && (
        <p className="text-sm text-muted">No upcoming bookings yet.</p>
      )}
    </div>
  );
}
