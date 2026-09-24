import type { BookingAction, CalendarBooking } from "./types";

export const ACTION_LABEL: Record<BookingAction, string> = {
  confirm: "Confirm",
  complete: "Mark as completed",
  no_show: "Mark no-show",
  cancel: "Cancel booking",
};

export const ACTION_ICON: Record<BookingAction, string> = {
  confirm: "check",
  complete: "task_alt",
  no_show: "person_off",
  cancel: "close",
};

/**
 * The single action most likely to be wanted right now, or null when the
 * booking is just waiting and nothing should compete with the row's content.
 * Everything else stays behind the ••• menu.
 */
export function primaryActionFor(booking: CalendarBooking, nowISO: string): BookingAction | null {
  if (booking.status === "pending") return "confirm";
  if (booking.status === "confirmed" && booking.startAt <= nowISO) return "complete";
  return null;
}

/** Remaining state transitions, in menu order. */
export function secondaryActionsFor(booking: CalendarBooking, nowISO: string): BookingAction[] {
  if (booking.status === "cancelled") return [];
  if (booking.status === "completed") return ["no_show"];

  const primary = primaryActionFor(booking, nowISO);
  const all: BookingAction[] = ["confirm", "complete", "no_show", "cancel"];
  return all.filter((action) => {
    if (action === primary) return false;
    if (action === "confirm" && booking.status !== "pending") return false;
    return true;
  });
}

/** Short status line shown in place of a primary button once a booking is settled. */
export function settledLabel(booking: CalendarBooking): { icon: string; text: string } | null {
  if (booking.status === "completed") return { icon: "check", text: "Completed" };
  if (booking.status === "no_show") return { icon: "person_off", text: "No-show" };
  if (booking.status === "cancelled") return { icon: "close", text: "Cancelled" };
  return null;
}

export function isInProgress(booking: CalendarBooking, nowISO: string): boolean {
  return booking.status === "confirmed" && booking.startAt <= nowISO && booking.endAt > nowISO;
}
