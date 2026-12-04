import type { Booking } from "@/lib/types/database";

export function computeCustomerStats(bookings: Booking[]): {
  totalSpendCents: number;
  noShowCount: number;
  lastVisit: string | null;
} {
  const completed = bookings.filter((b) => b.status === "completed");
  const lastVisit = completed.length
    ? completed.reduce((latest, b) => (b.start_at > latest ? b.start_at : latest), completed[0].start_at)
    : null;
  return {
    totalSpendCents: 0, // price lookup requires joining services; wired in the page component
    noShowCount: bookings.filter((b) => b.status === "no_show").length,
    lastVisit,
  };
}
