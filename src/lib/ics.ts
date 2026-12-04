import type { Booking, Business, Service } from "@/lib/types/database";

function toIcsDate(iso: string): string {
  return iso.replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export function generateBookingIcs(booking: Booking, business: Business, service: Service): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Bookora//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${booking.id}@bookora`,
    `DTSTART:${toIcsDate(booking.start_at)}`,
    `DTEND:${toIcsDate(booking.end_at)}`,
    `SUMMARY:${service.name} at ${business.name}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
