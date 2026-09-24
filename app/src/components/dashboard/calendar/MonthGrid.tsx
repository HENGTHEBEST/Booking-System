"use client";
import { clsx } from "clsx";
import { dayOfMonth, formatWeekdayShort, todayISODate } from "@/lib/calendar";
import type { CalendarBlock, CalendarBooking } from "./types";

/**
 * Month view stays deliberately high-level: load per day rather than names, so
 * the owner can see where the pressure is and drop into that day.
 */
export function MonthGrid({
  days,
  month,
  bookings,
  blocks,
  dailyCapacity,
  onSelectDay,
}: {
  days: string[];
  month: string;
  bookings: CalendarBooking[];
  blocks: CalendarBlock[];
  dailyCapacity: number;
  onSelectDay: (day: string) => void;
}) {
  const today = todayISODate();
  const monthPrefix = month.slice(0, 7);
  const weekdayLabels = days.slice(0, 7);

  return (
    <div className="overflow-hidden rounded-md border border-border bg-surface">
      <div className="grid grid-cols-7 border-b border-border">
        {weekdayLabels.map((day) => (
          <div
            key={day}
            className="px-3 py-2 text-center text-[10px] font-semibold uppercase tracking-widest text-muted"
          >
            {formatWeekdayShort(day)}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {days.map((day) => {
          const dayBookings = bookings.filter((b) => b.startAt.slice(0, 10) === day);
          const pending = dayBookings.filter((b) => b.status === "pending").length;
          const hasBlock = blocks.some((t) => t.startAt.slice(0, 10) <= day && t.endAt.slice(0, 10) >= day);
          const load = Math.min(100, Math.round((dayBookings.length / Math.max(1, dailyCapacity)) * 100));
          const outsideMonth = day.slice(0, 7) !== monthPrefix;

          return (
            <button
              key={day}
              type="button"
              onClick={() => onSelectDay(day)}
              className={clsx(
                "flex min-h-[104px] flex-col items-start gap-2 border-b border-l border-border p-3 text-left transition-colors hover:bg-surface2",
                outsideMonth && "bg-bg"
              )}
            >
              <div className="flex w-full items-center justify-between">
                <span
                  className={clsx(
                    "font-display text-sm font-semibold",
                    day === today
                      ? "flex h-6 w-6 items-center justify-center rounded-full bg-ink text-white"
                      : outsideMonth
                        ? "text-border-strong"
                        : "text-ink"
                  )}
                >
                  {dayOfMonth(day)}
                </span>
                {hasBlock && (
                  <span className="material-symbols-outlined text-[14px] text-muted" title="Has blocked time">
                    block
                  </span>
                )}
              </div>

              {dayBookings.length > 0 ? (
                <>
                  <div className="text-xs font-medium text-ink">
                    {dayBookings.length} booking{dayBookings.length === 1 ? "" : "s"}
                  </div>
                  {pending > 0 && (
                    <div className="text-[10px] font-medium text-danger">{pending} pending</div>
                  )}
                  <div className="mt-auto h-1 w-full overflow-hidden rounded-full bg-surface2">
                    <div
                      className={clsx("h-full rounded-full", load >= 80 ? "bg-danger" : "bg-ink")}
                      style={{ width: `${load}%` }}
                    />
                  </div>
                </>
              ) : (
                <span className="text-[10px] text-border-strong">—</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
