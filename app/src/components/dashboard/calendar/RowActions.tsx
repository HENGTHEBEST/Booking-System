"use client";
import { clsx } from "clsx";
import { Menu, type MenuItem } from "./Menu";
import { ACTION_ICON, ACTION_LABEL, primaryActionFor, secondaryActionsFor, settledLabel } from "./bookingActions";
import type { BookingAction, CalendarBooking } from "./types";

export type DrawerSection = "details" | "reschedule" | "staff" | "note";

/**
 * Contextual row controls: at most one primary button for the transition the
 * booking is actually waiting on, with everything else behind •••.
 */
export function RowActions({
  booking,
  nowISO,
  pending,
  onAction,
  onOpenDrawer,
  compact = false,
}: {
  booking: CalendarBooking;
  nowISO: string;
  pending: boolean;
  onAction: (bookingId: string, action: BookingAction) => void;
  onOpenDrawer: (bookingId: string, section?: DrawerSection) => void;
  compact?: boolean;
}) {
  const primary = primaryActionFor(booking, nowISO);
  const settled = settledLabel(booking);

  const items: MenuItem[] = [
    { key: "details", label: "View details", icon: "open_in_new", onSelect: () => onOpenDrawer(booking.id) },
  ];

  if (booking.status !== "cancelled") {
    items.push(
      { key: "reschedule", label: "Reschedule", icon: "event_repeat", onSelect: () => onOpenDrawer(booking.id, "reschedule") },
      { key: "staff", label: "Change staff", icon: "switch_account", onSelect: () => onOpenDrawer(booking.id, "staff") },
      { key: "note", label: booking.notes ? "Edit note" : "Add note", icon: "sticky_note_2", onSelect: () => onOpenDrawer(booking.id, "note") }
    );
  }

  const secondary = secondaryActionsFor(booking, nowISO);
  if (secondary.length > 0) {
    items.push({ type: "separator", key: "sep" });
    for (const action of secondary) {
      items.push({
        key: action,
        label: ACTION_LABEL[action],
        icon: ACTION_ICON[action],
        danger: action === "cancel",
        onSelect: () => onAction(booking.id, action),
      });
    }
  }

  return (
    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
      {primary && (
        <button
          type="button"
          disabled={pending}
          onClick={() => onAction(booking.id, primary)}
          className={clsx(
            "rounded border border-ink bg-ink px-3 py-1.5 text-xs font-semibold text-white transition-all",
            "hover:bg-black active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none",
            compact && "px-2 py-1 text-[11px]"
          )}
        >
          {primary === "complete" ? "Complete" : ACTION_LABEL[primary]}
        </button>
      )}
      {!primary && settled && !compact && (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted">
          <span className="material-symbols-outlined text-[14px]">{settled.icon}</span>
          {settled.text}
        </span>
      )}
      <Menu
        ariaLabel={`Actions for ${booking.customerName}'s booking`}
        trigger={<span className="material-symbols-outlined text-[18px]">more_horiz</span>}
        items={items}
        triggerClassName={compact ? "h-7 w-7" : "h-8 w-8"}
      />
    </div>
  );
}
