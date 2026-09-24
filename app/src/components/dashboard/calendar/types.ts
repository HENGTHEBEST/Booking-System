import type { BookingStatus, PaymentStatus, TimeBlockKind } from "@/lib/types/database";

/** A booking flattened with the names the calendar needs, so the client
 *  components never have to join across four lookup maps. */
export type CalendarBooking = {
  id: string;
  startAt: string;
  endAt: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  notes: string | null;
  serviceId: string;
  serviceName: string;
  durationMinutes: number;
  priceCents: number;
  depositCents: number;
  staffId: string;
  staffName: string;
  customerId: string;
  customerName: string;
  customerPhone: string | null;
  customerEmail: string | null;
  customerNotes: string | null;
};

/** Non-booking time on the schedule: blocked time, a break, or time off. */
export type CalendarBlock = {
  id: string;
  kind: TimeBlockKind;
  title: string | null;
  startAt: string;
  endAt: string;
  staffId: string | null;
  staffName: string | null;
};

export type StaffOption = { id: string; name: string };
export type ServiceOption = { id: string; name: string; durationMinutes: number; priceCents: number };

export type BookingAction = "confirm" | "complete" | "no_show" | "cancel";

export type ActionResult = { ok: true } | { ok: false; error: string };

export type CalendarFilterState = {
  staffId: string;
  serviceId: string;
  status: string;
  query: string;
};

/** "active" hides cancellations, which is what a day's schedule usually means. */
export const EMPTY_FILTERS: CalendarFilterState = {
  staffId: "all",
  serviceId: "all",
  status: "active",
  query: "",
};

export const BLOCK_KIND_LABEL: Record<TimeBlockKind, string> = {
  block: "Blocked",
  break: "Break",
  time_off: "Time off",
};

export function matchesFilters(booking: CalendarBooking, filters: CalendarFilterState): boolean {
  if (filters.staffId !== "all" && booking.staffId !== filters.staffId) return false;
  if (filters.serviceId !== "all" && booking.serviceId !== filters.serviceId) return false;
  if (filters.status === "active") {
    if (booking.status === "cancelled") return false;
  } else if (filters.status === "unpaid") {
    if (booking.status === "cancelled" || booking.paymentStatus === "paid") return false;
  } else if (filters.status !== "all" && booking.status !== filters.status) {
    return false;
  }
  const q = filters.query.trim().toLowerCase();
  if (!q) return true;
  return [booking.customerName, booking.serviceName, booking.staffName, booking.customerEmail ?? "", booking.customerPhone ?? ""]
    .join(" ")
    .toLowerCase()
    .includes(q);
}
