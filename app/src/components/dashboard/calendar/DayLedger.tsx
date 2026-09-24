"use client";
import { clsx } from "clsx";
import { Badge } from "@/components/ui/Badge";
import { PaymentStatusToggle } from "@/components/booking/PaymentStatusToggle";
import { formatClock, formatDayHeading, todayISODate } from "@/lib/calendar";
import { RowActions, type DrawerSection } from "./RowActions";
import { isInProgress } from "./bookingActions";
import { BLOCK_KIND_LABEL, type BookingAction, type CalendarBlock, type CalendarBooking } from "./types";

const ACCENT_BY_STATUS: Record<CalendarBooking["status"], string> = {
  confirmed: "bg-ink",
  pending: "bg-border-strong",
  completed: "bg-border-strong",
  cancelled: "bg-border",
  no_show: "bg-danger",
};

function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

/** The day's schedule as a compact ledger: one line per booking, with blocked
 *  time interleaved in chronological order. */
export function DayLedger({
  days,
  bookings,
  blocks,
  nowISO,
  pendingId,
  onAction,
  onOpenDrawer,
  onDeleteBlock,
}: {
  days: string[];
  bookings: CalendarBooking[];
  blocks: CalendarBlock[];
  nowISO: string;
  pendingId: string | null;
  onAction: (bookingId: string, action: BookingAction) => void;
  onOpenDrawer: (bookingId: string, section?: DrawerSection) => void;
  onDeleteBlock: (blockId: string) => void;
}) {
  const today = todayISODate();

  const sections = days.map((day) => ({
    day,
    entries: [
      ...bookings.filter((b) => b.startAt.slice(0, 10) === day).map((b) => ({ kind: "booking" as const, at: b.startAt, booking: b })),
      ...blocks
        .filter((t) => t.startAt.slice(0, 10) <= day && t.endAt.slice(0, 10) >= day)
        .map((t) => ({ kind: "block" as const, at: t.startAt, block: t })),
    ].sort((a, b) => a.at.localeCompare(b.at)),
  }));

  const hasAnything = sections.some((s) => s.entries.length > 0);

  if (!hasAnything) {
    return (
      <div className="rounded-md border border-border bg-surface p-10 text-center">
        <p className="text-sm text-muted">Nothing on the schedule for this range.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {sections.map(({ day, entries }) => (
        <div key={day} className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <h3 className="font-display text-lg font-semibold text-ink">{formatDayHeading(day)}</h3>
            {day === today && (
              <span className="rounded bg-ink px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">
                Today
              </span>
            )}
            <span className="ml-auto text-[11px] font-semibold uppercase tracking-wider text-muted">
              {entries.length} entr{entries.length === 1 ? "y" : "ies"}
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {entries.map((entry) =>
              entry.kind === "block" ? (
                <BlockRow key={entry.block.id} block={entry.block} onDelete={onDeleteBlock} />
              ) : (
                <BookingRow
                  key={entry.booking.id}
                  booking={entry.booking}
                  nowISO={nowISO}
                  pending={pendingId === entry.booking.id}
                  onAction={onAction}
                  onOpenDrawer={onOpenDrawer}
                />
              )
            )}
            {entries.length === 0 && (
              <p className="rounded-md border border-dashed border-border px-4 py-6 text-center text-xs text-muted">
                Nothing booked.
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function BookingRow({
  booking,
  nowISO,
  pending,
  onAction,
  onOpenDrawer,
}: {
  booking: CalendarBooking;
  nowISO: string;
  pending: boolean;
  onAction: (bookingId: string, action: BookingAction) => void;
  onOpenDrawer: (bookingId: string, section?: DrawerSection) => void;
}) {
  const struck = booking.status === "cancelled" || booking.status === "no_show";
  const live = isInProgress(booking, nowISO);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpenDrawer(booking.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpenDrawer(booking.id);
        }
      }}
      className={clsx(
        "relative grid cursor-pointer grid-cols-1 items-center gap-4 overflow-hidden rounded-md border bg-surface p-4 pl-5",
        "lg:grid-cols-[120px_minmax(0,1fr)_minmax(0,1fr)_170px_auto]",
        "transition-colors hover:border-border-strong focus:outline-none focus-visible:border-ink",
        live ? "border-ink" : "border-border",
        pending && "opacity-60"
      )}
    >
      <div className={clsx("absolute bottom-0 left-0 top-0 w-1", ACCENT_BY_STATUS[booking.status])} />

      <div className="flex flex-col">
        <span className={clsx("font-display text-base font-semibold text-ink", struck && "text-muted line-through")}>
          {formatClock(booking.startAt)}
        </span>
        <span className="mt-0.5 text-[11px] text-muted">{formatClock(booking.endAt)}</span>
      </div>

      <div className="min-w-0">
        <div className={clsx("truncate text-sm font-medium text-ink", struck && "text-muted line-through")}>
          {booking.serviceName}
        </div>
        <div className="mt-0.5 truncate text-[11px] text-muted">
          {booking.staffName} · {booking.durationMinutes}m
        </div>
      </div>

      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface2 text-[11px] font-semibold text-ink">
          {initials(booking.customerName)}
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-medium text-ink">{booking.customerName}</div>
          {(booking.customerPhone || booking.customerEmail) && (
            <div className="truncate text-[11px] text-muted">{booking.customerPhone ?? booking.customerEmail}</div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2" onClick={(e) => e.stopPropagation()}>
        <Badge status={booking.status}>{live ? "in progress" : booking.status.replace("_", "-")}</Badge>
        <PaymentStatusToggle bookingId={booking.id} initialStatus={booking.paymentStatus} />
      </div>

      <RowActions
        booking={booking}
        nowISO={nowISO}
        pending={pending}
        onAction={onAction}
        onOpenDrawer={onOpenDrawer}
      />
    </div>
  );
}

function BlockRow({ block, onDelete }: { block: CalendarBlock; onDelete: (blockId: string) => void }) {
  return (
    <div className="relative flex items-center gap-4 overflow-hidden rounded-md border border-dashed border-border-strong bg-bg p-4 pl-5">
      <div className="absolute bottom-0 left-0 top-0 w-1 bg-border-strong" />
      <div className="flex w-[120px] shrink-0 flex-col">
        <span className="font-display text-base font-semibold text-muted">{formatClock(block.startAt)}</span>
        <span className="mt-0.5 text-[11px] text-muted">{formatClock(block.endAt)}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] font-semibold uppercase tracking-widest text-muted">
          {BLOCK_KIND_LABEL[block.kind]}
        </div>
        <div className="truncate text-sm text-ink">
          {block.title ?? BLOCK_KIND_LABEL[block.kind]}
          {block.staffName && <span className="text-muted"> · {block.staffName}</span>}
          {!block.staffName && <span className="text-muted"> · whole business</span>}
        </div>
      </div>
      <button
        type="button"
        aria-label="Remove this block"
        onClick={() => onDelete(block.id)}
        className="flex h-8 w-8 items-center justify-center rounded text-muted transition-colors hover:bg-surface2 hover:text-danger"
      >
        <span className="material-symbols-outlined text-[18px]">delete</span>
      </button>
    </div>
  );
}
