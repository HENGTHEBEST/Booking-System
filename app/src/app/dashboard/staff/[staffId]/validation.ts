type WeeklyHours = Record<string, { start: string; end: string } | null>;

export function buildWorkingHoursPatch(
  current: WeeklyHours,
  day: string,
  enabled: boolean,
  start: string,
  end: string
): WeeklyHours {
  if (!enabled) {
    return Object.fromEntries(Object.entries(current).filter(([key]) => key !== day));
  }
  if (end <= start) throw new Error("end time must be after start time");
  return { ...current, [day]: { start, end } };
}
