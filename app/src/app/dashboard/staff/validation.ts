export function parseWorkingHours(day: string, start: string, end: string) {
  if (end <= start) throw new Error("end time must be after start time");
  return { [day]: { start, end } };
}
