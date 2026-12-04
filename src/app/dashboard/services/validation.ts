export function validateServiceInput(input: {
  name: string;
  duration_minutes: number;
  price_cents: number;
}): { valid: true } | { valid: false; error: string } {
  if (!input.name.trim()) return { valid: false, error: "Name is required" };
  if (input.duration_minutes <= 0) return { valid: false, error: "Duration must be greater than 0" };
  if (input.price_cents < 0) return { valid: false, error: "Price cannot be negative" };
  return { valid: true };
}
