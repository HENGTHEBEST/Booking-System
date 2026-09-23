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

const timeFmt: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit" };

export function CalendarView({
  bookings,
  serviceNames,
  serviceDurations = {},
  customerNames,
  customerContacts = {},
  staffNames = {},
  onAction,
}: {
  bookings: Booking[];
  serviceNames: Record<string, string>;
  serviceDurations?: Record<string, number>;
  customerNames: Record<string, string>;
  customerContacts?: Record<string, string>;
  staffNames?: Record<string, string>;
  onAction: (bookingId: string, action: BookingAction) => void;
}) {
  const grouped = groupBookingsByDay(bookings);

  return (
    <div className="flex flex-col gap-8">
      {[...grouped.entries()].map(([day, dayBookings]) => (
        <div key={day} className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <h3 className="font-display text-lg font-semibold text-ink">
              {new Date(`${day}T00:00:00Z`).toLocaleDateString(undefined, { weekday: "long" })}
            </h3>
            <span className="text-border-strong">•</span>
            <span className="text-sm text-muted">
              {new Date(`${day}T00:00:00Z`).toLocaleDateString(undefined, {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            <span className="ml-auto text-[11px] uppercase tracking-wider text-muted font-semibold">
              {dayBookings.length} session{dayBookings.length === 1 ? "" : "s"}
            </span>
          </div>
          <div className="flex flex-col gap-2.5">
            {dayBookings.map((b) => {
              const start = new Date(b.start_at);
              const end = new Date(b.end_at);
              const duration =
                serviceDurations[b.service_id] ?? Math.round((end.getTime() - start.getTime()) / 60000);
              const struck = b.status === "cancelled" || b.status === "no_show";
              const contact = customerContacts[b.customer_id];
              return (
                <div
                  key={b.id}
                  className="relative overflow-hidden grid grid-cols-1 lg:grid-cols-[130px_minmax(0,1fr)_minmax(0,1fr)_140px_auto] items-center gap-4 bg-surface border border-border rounded-md p-4 pl-5"
                >
                  <div className={clsx("absolute left-0 top-0 bottom-0 w-1", ACCENT_BY_STATUS[b.status])} />

                  <div className="flex flex-col">
                    <span
                      className={clsx(
                        "font-display text-base font-semibold text-ink",
                        struck && "line-through text-muted"
                      )}
                    >
                      {start.toLocaleTimeString([], timeFmt)}
                    </span>
                    <span className="text-[11px] text-muted mt-0.5">
                      {end.toLocaleTimeString([], timeFmt)} · {duration}m
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className={clsx("text-sm font-medium text-ink truncate", struck && "line-through text-muted")}>
                      {serviceNames[b.service_id] ?? "Service"}
                    </div>
                    {staffNames[b.staff_id] && (
                      <div className="text-[11px] text-muted mt-0.5 truncate">
                        <span className="uppercase tracking-wider">Practitioner</span> · {staffNames[b.staff_id]}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-surface2 border border-border flex items-center justify-center text-[11px] font-semibold text-ink shrink-0">
                      {(customerNames[b.customer_id] ?? "?")
                        .split(" ")
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join("")
                        .toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-ink truncate">{customerNames[b.customer_id]}</div>
                      {contact && <div className="text-[11px] text-muted truncate">{contact}</div>}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge status={b.status}>{b.status.replace("_", "-")}</Badge>
                    <PaymentStatusToggle bookingId={b.id} initialStatus={b.payment_status} />
                  </div>

                  <select
                    className="text-xs border border-border rounded px-2 py-1.5 bg-surface text-ink"
                    onChange={(e) => onAction(b.id, e.target.value as BookingAction)}
                    defaultValue=""
                    aria-label="Update booking status"
                  >
                    <option value="" disabled>
                      Action
                    </option>
                    <option value="confirm">Confirm</option>
                    <option value="complete">Complete</option>
                    <option value="no_show">No-show</option>
                    <option value="cancel">Cancel</option>
                  </select>
                </div>
              );
            })}
          </div>
        </div>
      ))}
      {grouped.size === 0 && (
        <div className="bg-surface border border-border rounded-md p-8 text-center">
          <p className="text-sm text-muted">No upcoming bookings yet.</p>
        </div>
      )}
    </div>
  );
}
