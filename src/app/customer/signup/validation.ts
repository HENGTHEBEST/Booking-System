export function validateCustomerSignup(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): { valid: true } | { valid: false; error: string } {
  if (!input.name.trim()) return { valid: false, error: "Name is required" };
  if (input.password.length < 8) return { valid: false, error: "Password must be at least 8 characters" };
  return { valid: true };
}
