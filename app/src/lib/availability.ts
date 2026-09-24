import type { Staff, Booking, TimeBlock } from "@/lib/types/database";

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

export interface AvailabilityInput {
  date: string; // "YYYY-MM-DD"
  durationMinutes: number;
  bufferMinutes: number;
  staff: Staff[];
  bookings: Booking[]; // pre-filtered to this date, these staff
  timeBlocks?: TimeBlock[]; // pre-filtered to this date; a null staff_id blocks every staff member
  timezone: string; // reserved for future timezone conversion; UTC assumed in V1
  now: Date;
}

export interface AvailableSlot {
  time: string; // "HH:mm"
  availableStaffIds: string[];
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function toHHMM(minutes: number): string {
  const h = Math.floor(minutes / 60).toString().padStart(2, "0");
  const m = (minutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

function staffSlotsForDay(
  staffMember: Staff,
  input: AvailabilityInput
): number[] {
  if (staffMember.days_off.includes(input.date)) return [];

  const weekday = WEEKDAYS[new Date(`${input.date}T00:00:00Z`).getUTCDay()];
  const hours = staffMember.working_hours[weekday];
  if (!hours) return [];

  const step = input.durationMinutes + input.bufferMinutes;
  const start = toMinutes(hours.start);
  const end = toMinutes(hours.end);

  const raw: number[] = [];
  for (let t = start; t + input.durationMinutes <= end; t += step) {
    raw.push(t);
  }

  const blocked = new Set<number>();

  for (const brk of staffMember.breaks) {
    if (brk.day !== weekday) continue;
    const brkStart = toMinutes(brk.start);
    const brkEnd = toMinutes(brk.end);
    for (const t of raw) {
      if (t < brkEnd && t + input.durationMinutes > brkStart) blocked.add(t);
    }
  }

  for (const block of input.timeBlocks ?? []) {
    if (block.staff_id && block.staff_id !== staffMember.id) continue;
    // Clamp multi-day blocks (e.g. time off) to the bounds of the day being offered.
    const blockStart = block.start_at.slice(0, 10) < input.date ? 0 : toMinutes(block.start_at.slice(11, 16));
    const blockEnd = block.end_at.slice(0, 10) > input.date ? 24 * 60 : toMinutes(block.end_at.slice(11, 16));
    for (const t of raw) {
      if (t < blockEnd && t + input.durationMinutes > blockStart) blocked.add(t);
    }
  }

  const dayBookings = input.bookings.filter((b) => b.staff_id === staffMember.id);
  for (const booking of dayBookings) {
    const bookingStart = toMinutes(booking.start_at.slice(11, 16));
    const bookingEnd = toMinutes(booking.end_at.slice(11, 16));
    const paddedStart = bookingStart - input.bufferMinutes;
    const paddedEnd = bookingEnd + input.bufferMinutes;
    for (const t of raw) {
      if (t < paddedEnd && t + input.durationMinutes > paddedStart) blocked.add(t);
    }
  }

  const nowMinutes =
    input.now.toISOString().slice(0, 10) === input.date
      ? input.now.getUTCHours() * 60 + input.now.getUTCMinutes()
      : -1;

  return raw.filter((t) => !blocked.has(t) && t > nowMinutes);
}

export function getAvailableSlots(input: AvailabilityInput): AvailableSlot[] {
  const perStaff = new Map<string, number[]>();
  for (const staffMember of input.staff) {
    perStaff.set(staffMember.id, staffSlotsForDay(staffMember, input));
  }

  const byTime = new Map<number, string[]>();
  for (const [staffId, slots] of perStaff) {
    for (const t of slots) {
      byTime.set(t, [...(byTime.get(t) ?? []), staffId]);
    }
  }

  return [...byTime.entries()]
    .sort(([a], [b]) => a - b)
    .map(([t, staffIds]) => ({ time: toHHMM(t), availableStaffIds: staffIds }));
}
