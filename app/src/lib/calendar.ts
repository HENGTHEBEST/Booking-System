/**
 * Calendar date helpers.
 *
 * Bookings are written as UTC wall-clock (`${date}T${time}:00Z`, see
 * app/api/bookings/route.ts), so every label here is derived from the stored
 * string rather than from the viewer's local timezone. That keeps the ledger,
 * the week grid and the customer-facing slot picker showing the same clock.
 */

export type CalendarViewMode = "day" | "week" | "month";

export const VIEW_MODES: CalendarViewMode[] = ["day", "week", "month"];

export function isViewMode(value: string | undefined): value is CalendarViewMode {
  return value === "day" || value === "week" || value === "month";
}

/** "YYYY-MM-DD" for today, in UTC. */
export function todayISODate(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function isISODate(value: string | undefined): value is string {
  return !!value && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function toUTC(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

export function addDays(date: string, days: number): string {
  const d = toUTC(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function addMonths(date: string, months: number): string {
  const d = toUTC(date);
  const targetMonth = d.getUTCMonth() + months;
  const anchor = new Date(Date.UTC(d.getUTCFullYear(), targetMonth, 1));
  const lastDay = new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() + 1, 0)).getUTCDate();
  anchor.setUTCDate(Math.min(d.getUTCDate(), lastDay));
  return anchor.toISOString().slice(0, 10);
}

/** Monday-first week start. */
export function startOfWeek(date: string): string {
  const d = toUTC(date);
  const offset = (d.getUTCDay() + 6) % 7;
  return addDays(date, -offset);
}

export function startOfMonth(date: string): string {
  return `${date.slice(0, 7)}-01`;
}

export function endOfMonth(date: string): string {
  const d = toUTC(date);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).toISOString().slice(0, 10);
}

/** Inclusive day range the given view needs loaded. */
export function rangeForView(view: CalendarViewMode, date: string): { from: string; to: string } {
  if (view === "day") return { from: date, to: date };
  if (view === "week") {
    const from = startOfWeek(date);
    return { from, to: addDays(from, 6) };
  }
  // Month view shows leading/trailing days of the surrounding weeks.
  return { from: startOfWeek(startOfMonth(date)), to: addDays(startOfWeek(endOfMonth(date)), 6) };
}

export function eachDay(from: string, to: string): string[] {
  const days: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
  return days;
}

export function shiftByView(view: CalendarViewMode, date: string, direction: 1 | -1): string {
  if (view === "day") return addDays(date, direction);
  if (view === "week") return addDays(date, 7 * direction);
  return addMonths(date, direction);
}

/** "04:00 PM" from a stored timestamp, read as UTC wall-clock. */
export function formatClock(isoTimestamp: string): string {
  const [h, m] = isoTimestamp.slice(11, 16).split(":").map(Number);
  const suffix = h < 12 ? "AM" : "PM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hour12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** Minutes past midnight, clamped to the given day for multi-day entries. */
export function minutesIntoDay(isoTimestamp: string, day: string): number {
  const stamp = isoTimestamp.slice(0, 10);
  if (stamp < day) return 0;
  if (stamp > day) return 24 * 60;
  const [h, m] = isoTimestamp.slice(11, 16).split(":").map(Number);
  return h * 60 + m;
}

export function durationMinutes(startAt: string, endAt: string): number {
  return Math.max(0, Math.round((new Date(endAt).getTime() - new Date(startAt).getTime()) / 60000));
}

export function formatDayHeading(date: string): string {
  return toUTC(date).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatRangeHeading(view: CalendarViewMode, date: string): string {
  if (view === "day") return formatDayHeading(date);
  if (view === "month") {
    return toUTC(date).toLocaleDateString(undefined, { month: "long", year: "numeric", timeZone: "UTC" });
  }
  const from = startOfWeek(date);
  const to = addDays(from, 6);
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", timeZone: "UTC" };
  const year = toUTC(to).toLocaleDateString(undefined, { year: "numeric", timeZone: "UTC" });
  return `${toUTC(from).toLocaleDateString(undefined, opts)} – ${toUTC(to).toLocaleDateString(undefined, opts)}, ${year}`;
}

export function formatWeekdayShort(date: string): string {
  return toUTC(date).toLocaleDateString(undefined, { weekday: "short", timeZone: "UTC" }).toUpperCase();
}

export function dayOfMonth(date: string): number {
  return toUTC(date).getUTCDate();
}
