"use client";
import { clsx } from "clsx";
import { dayOfMonth, formatClock, formatWeekdayShort, minutesIntoDay, todayISODate } from "@/lib/calendar";
import { BLOCK_KIND_LABEL, type CalendarBlock, type CalendarBooking } from "./types";

const PX_PER_MINUTE = 0.9;
const DEFAULT_START_HOUR = 8;
const DEFAULT_END_HOUR = 20;

const TONE_BY_STATUS: Record<CalendarBooking["status"], string> = {
  confirmed: "bg-ink text-white border-ink",
  pending: "bg-surface2 text-ink border-border-strong",
  completed: "bg-bg text-muted border-border",
  cancelled: "bg-transparent text-muted border-dashed border-border-strong line-through",
  no_show: "bg-danger text-white border-danger",
};

/** The operational week: seven day columns against an hour rail, with blocked
 *  time drawn behind the bookings it protects. */
export function WeekGrid({
  days,
  bookings,
  blocks,
  onOpenDrawer,
}: {
  days: string[];
  bookings: CalendarBooking[];
  blocks: CalendarBlock[];
  onOpenDrawer: (bookingId: string) => void;
}) {
  const today = todayISODate();

  // Widen the rail only as far as the day's real edges demand.
  const starts = bookings.map((b) => minutesIntoDay(b.startAt, b.startAt.slice(0, 10)));
  const ends = bookings.map((b) => minutesIntoDay(b.endAt, b.startAt.slice(0, 10)));
  const startHour = Math.min(DEFAULT_START_HOUR, ...starts.map((m) => Math.floor(m / 60)));
  const endHour = Math.max(DEFAULT_END_HOUR, ...ends.map((m) => Math.ceil(m / 60)));
  const hours = Array.from({ length: endHour - startHour }, (_, i) => startHour + i);
  const railHeight = (endHour - startHour) * 60 * PX_PER_MINUTE;

  function offset(minutes: number): number {
    return (minutes - startHour * 60) * PX_PER_MINUTE;
  }

  return (
    <div className="overflow-x-auto rounded-md border border-border bg-surface">
      <div className="min-w-[860px]">
        <div className="grid grid-cols-[56px_repeat(7,minmax(0,1fr))] border-b border-border">
          <div />
          {days.map((day) => (
            <div
              key={day}
              className={clsx(
                "border-l border-border px-2 py-2.5 text-center",
                day === today && "bg-surface2"
              )}
            >
              <div className="text-[10px] font-semibold uppercase tracking-widest text-muted">
                {formatWeekdayShort(day)}
              </div>
              <div className={clsx("font-display text-lg font-semibold", day === today ? "text-ink" : "text-muted")}>
                {dayOfMonth(day)}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-[56px_repeat(7,minmax(0,1fr))]">
          <div className="relative" style={{ height: railHeight }}>
            {hours.map((h) => (
              <div
                key={h}
                className="absolute right-2 -translate-y-1/2 text-[10px] text-muted"
                style={{ top: offset(h * 60) }}
              >
                {String(h).padStart(2, "0")}:00
              </div>
            ))}
          </div>

          {days.map((day) => {
            const dayBookings = bookings.filter((b) => b.startAt.slice(0, 10) === day);
            const dayBlocks = blocks.filter((t) => t.startAt.slice(0, 10) <= day && t.endAt.slice(0, 10) >= day);
            return (
              <div
                key={day}
                className={clsx("relative border-l border-border", day === today && "bg-surface2/40")}
                style={{ height: railHeight }}
              >
                {hours.map((h) => (
                  <div
                    key={h}
                    className="absolute inset-x-0 border-t border-border/60"
                    style={{ top: offset(h * 60) }}
                  />
                ))}

                {dayBlocks.map((block) => {
                  const top = offset(minutesIntoDay(block.startAt, day));
                  const height = Math.max(
                    12,
                    (minutesIntoDay(block.endAt, day) - minutesIntoDay(block.startAt, day)) * PX_PER_MINUTE
                  );
                  return (
                    <div
                      key={block.id}
                      title={`${BLOCK_KIND_LABEL[block.kind]}${block.title ? ` · ${block.title}` : ""}`}
                      className="absolute inset-x-0.5 rounded-sm border border-dashed border-border-strong bg-[repeating-linear-gradient(45deg,transparent,transparent_4px,rgba(200,197,202,0.35)_4px,rgba(200,197,202,0.35)_8px)] px-1.5 py-1"
                      style={{ top, height }}
                    >
                      <div className="truncate text-[9px] font-semibold uppercase tracking-wider text-muted">
                        {block.title ?? BLOCK_KIND_LABEL[block.kind]}
                      </div>
                    </div>
                  );
                })}

                {dayBookings.map((booking) => {
                  const startMin = minutesIntoDay(booking.startAt, day);
                  const height = Math.max(22, booking.durationMinutes * PX_PER_MINUTE);
                  return (
                    <button
                      key={booking.id}
                      type="button"
                      onClick={() => onOpenDrawer(booking.id)}
                      title={`${formatClock(booking.startAt)} · ${booking.serviceName} · ${booking.customerName}`}
                      className={clsx(
                        "absolute inset-x-1 overflow-hidden rounded-sm border px-1.5 py-1 text-left transition-transform hover:z-10 hover:scale-[1.01]",
                        TONE_BY_STATUS[booking.status]
                      )}
                      style={{ top: offset(startMin), height }}
                    >
                      <div className="truncate text-[10px] font-semibold leading-tight">
                        {formatClock(booking.startAt).replace(/^0/, "")}
                      </div>
                      <div className="truncate text-[11px] leading-tight">{booking.customerName}</div>
                      {height > 44 && (
                        <div className="truncate text-[10px] leading-tight opacity-80">{booking.serviceName}</div>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
