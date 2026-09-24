"use client";
import { useEffect, useState } from "react";
import { clsx } from "clsx";

const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];
const MONTH_FORMAT = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" });

function monthKey(d: Date) {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function AvailabilityCalendar({
  businessSlug,
  serviceId,
  staffId,
  selectedDate,
  onSelect,
}: {
  businessSlug: string;
  serviceId: string;
  staffId: string | null;
  selectedDate: string | null;
  onSelect: (date: string) => void;
}) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
  });
  const [availableDates, setAvailableDates] = useState<Set<string> | null>(null);
  const [limitedDates, setLimitedDates] = useState<Set<string>>(new Set());

  useEffect(() => {
    setAvailableDates(null);
    setLimitedDates(new Set());
    const params = new URLSearchParams({
      businessSlug,
      serviceId,
      month: monthKey(cursor),
    });
    if (staffId) params.set("staffId", staffId);
    fetch(`/api/availability/month?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        setAvailableDates(new Set<string>(data.availableDates ?? []));
        setLimitedDates(new Set<string>(data.limitedDates ?? []));
      });
  }, [businessSlug, serviceId, staffId, cursor]);

  const year = cursor.getUTCFullYear();
  const month = cursor.getUTCMonth();
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

  const cells: (string | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => `${year}-${String(month + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`),
  ];

  const isPastMonth =
    year < new Date().getUTCFullYear() ||
    (year === new Date().getUTCFullYear() && month <= new Date().getUTCMonth());

  return (
    <div className="w-fit">
      <div className="flex items-center justify-between mb-6 gap-4">
        <button
          type="button"
          aria-label="Previous month"
          disabled={isPastMonth}
          onClick={() => setCursor(new Date(Date.UTC(year, month - 1, 1)))}
          className="w-8 h-8 flex items-center justify-center rounded-full border border-border-strong text-muted hover:border-ink hover:text-ink disabled:opacity-25 disabled:pointer-events-none transition-colors text-sm"
        >
          ←
        </button>
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
          {MONTH_FORMAT.format(cursor)}
        </span>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => setCursor(new Date(Date.UTC(year, month + 1, 1)))}
          className="w-8 h-8 flex items-center justify-center rounded-full border border-border-strong text-muted hover:border-ink hover:text-ink transition-colors text-sm"
        >
          →
        </button>
      </div>

      <div className="grid grid-cols-[repeat(7,2.75rem)] gap-x-1 mb-2">
        {WEEKDAY_LABELS.map((w, i) => (
          <div key={i} className="text-center text-[11px] uppercase tracking-wider text-muted font-semibold py-1">
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[repeat(7,2.75rem)] gap-x-1 gap-y-3">
        {cells.map((date, i) => {
          if (!date) return <div key={`empty-${i}`} className="w-11 h-11" />;
          const isPast = date < todayStr;
          const isAvailable = !isPast && availableDates?.has(date);
          const isLimited = isAvailable && limitedDates.has(date);
          const isLoading = availableDates === null && !isPast;
          const isSelected = date === selectedDate;
          const isFullyBooked = !isPast && !isLoading && !isAvailable;
          const dayNum = Number(date.slice(8, 10));

          return (
            <button
              key={date}
              type="button"
              disabled={isPast || isFullyBooked}
              onClick={() => onSelect(date)}
              className={clsx(
                "relative w-11 h-11 rounded-full text-sm flex items-center justify-center border border-transparent transition-colors",
                isSelected && "bg-ink text-cream-surface font-semibold",
                !isSelected && (isPast || isFullyBooked) && "text-faint",
                isFullyBooked && "line-through decoration-1",
                !isSelected && !isPast && isLoading && "text-muted animate-pulse",
                !isSelected && !isPast && !isLoading && isAvailable && "text-ink font-medium hover:border-champagne/70 cursor-pointer"
              )}
            >
              {dayNum}
              {isLimited && !isSelected && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-champagne" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-muted">
        <span>Available</span>
        <span className="text-border-strong">·</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-champagne inline-block" />
          Limited
        </span>
        <span className="text-border-strong">·</span>
        <span>Fully booked</span>
      </div>
    </div>
  );
}
