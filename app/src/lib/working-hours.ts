const DAY_ORDER = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
const DAY_LABEL: Record<string, string> = {
  monday: "Mon", tuesday: "Tue", wednesday: "Wed", thursday: "Thu",
  friday: "Fri", saturday: "Sat", sunday: "Sun",
};

export function summarizeWeeklyHours(
  workingHours: Record<string, { start: string; end: string } | null>
): string {
  const entries = DAY_ORDER
    .map((day) => ({ day, hours: workingHours[day] }))
    .filter(
      (e): e is { day: (typeof DAY_ORDER)[number]; hours: { start: string; end: string } } => Boolean(e.hours)
    );

  if (entries.length === 0) return "No hours set";

  const first = entries[0];
  const startIndex = DAY_ORDER.indexOf(first.day);
  const isContiguousIdentical =
    entries.length >= 2 &&
    entries.every(
      (e, i) =>
        e.hours.start === first.hours.start &&
        e.hours.end === first.hours.end &&
        e.day === DAY_ORDER[startIndex + i]
    );

  if (isContiguousIdentical) {
    const last = entries[entries.length - 1];
    return `${DAY_LABEL[first.day]}–${DAY_LABEL[last.day]} ${first.hours.start}–${first.hours.end}`;
  }

  return entries.map((e) => `${DAY_LABEL[e.day]} ${e.hours.start}–${e.hours.end}`).join(", ");
}

export function totalWeeklyHours(
  workingHours: Record<string, { start: string; end: string } | null>
): number {
  let total = 0;
  for (const day of DAY_ORDER) {
    const hours = workingHours[day];
    if (!hours) continue;
    const [startH, startM] = hours.start.split(":").map(Number);
    const [endH, endM] = hours.end.split(":").map(Number);
    total += (endH * 60 + endM - (startH * 60 + startM)) / 60;
  }
  return total;
}
