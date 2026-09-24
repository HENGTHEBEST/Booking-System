import type { CalendarBooking } from "./types";

/** Two-hour buckets the rhythm bar chart is drawn from. */
const RHYTHM_START_HOUR = 9;
const RHYTHM_BUCKETS = 5;
const BUCKET_HOURS = 2;

export type RhythmBucket = { hour: number; count: number };

export type CalendarSummaryData = {
  total: number;
  upcoming: number;
  completed: number;
  pending: number;
  projectedCents: number;
  collectedCents: number;
  outstandingCents: number;
  rhythm: RhythmBucket[];
  peak: RhythmBucket | null;
  capacity: number;
};

function hourOf(isoTimestamp: string): number {
  return Number(isoTimestamp.slice(11, 13));
}

function formatHour(hour: number): string {
  const suffix = hour < 12 ? "AM" : "PM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12} ${suffix}`;
}

/** "3–5 PM", collapsing the suffix when both ends share it. */
export function formatPeakRange(bucket: RhythmBucket): string {
  const end = bucket.hour + BUCKET_HOURS;
  const sameHalf = bucket.hour < 12 === end < 12;
  const startLabel = sameHalf ? String(bucket.hour % 12 === 0 ? 12 : bucket.hour % 12) : formatHour(bucket.hour);
  return `${startLabel}–${formatHour(end)}`;
}

/**
 * Operational read of whatever range is currently loaded: what is left to run,
 * what is banked, and what still needs a decision.
 */
export function summarize(
  bookings: CalendarBooking[],
  nowISO: string,
  staffCount: number,
  dayCount: number
): CalendarSummaryData {
  const live = bookings.filter((b) => b.status !== "cancelled");

  let projectedCents = 0;
  let collectedCents = 0;
  let upcoming = 0;
  let completed = 0;
  let pending = 0;

  for (const b of live) {
    projectedCents += b.priceCents;
    if (b.paymentStatus === "paid") collectedCents += b.priceCents;
    else if (b.paymentStatus === "deposit_paid") collectedCents += b.depositCents;

    if (b.status === "completed") completed += 1;
    else if (b.endAt > nowISO) upcoming += 1;
    if (b.status === "pending") pending += 1;
  }

  const rhythm: RhythmBucket[] = Array.from({ length: RHYTHM_BUCKETS }, (_, i) => {
    const hour = RHYTHM_START_HOUR + i * BUCKET_HOURS;
    return {
      hour,
      count: live.filter((b) => hourOf(b.startAt) >= hour && hourOf(b.startAt) < hour + BUCKET_HOURS).length,
    };
  });
  const busiest = rhythm.reduce((max, r) => (r.count > max.count ? r : max), rhythm[0]);

  return {
    total: live.length,
    upcoming,
    completed,
    pending,
    projectedCents,
    collectedCents,
    outstandingCents: Math.max(0, projectedCents - collectedCents),
    rhythm,
    peak: busiest.count > 0 ? busiest : null,
    // Eight slots per practitioner per day is the same rough yardstick the
    // ledger used before; it scales with the range now in view.
    capacity: Math.max(1, staffCount) * 8 * Math.max(1, dayCount),
  };
}
