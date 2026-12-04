import { Resend } from "resend";
import type { Booking, Business, Service, Customer } from "@/lib/types/database";

export function renderConfirmationEmail(input: {
  businessName: string;
  serviceName: string;
  startAt: string;
  manageUrl: string;
}): { subject: string; html: string } {
  const date = new Date(input.startAt);
  const formatted = date.toLocaleString("en-US", {
    weekday: "long",
    hour: "numeric",
    minute: "2-digit",
    month: "long",
    day: "numeric",
  });
  return {
    subject: `Confirmed: ${input.serviceName} at ${input.businessName}`,
    html: `
      <p>Your ${input.serviceName} at ${input.businessName} is confirmed for ${formatted}.</p>
      <p><a href="${input.manageUrl}">Manage your booking</a></p>
    `,
  };
}

export async function sendBookingConfirmationEmail(
  booking: Booking,
  business: Business,
  service: Service,
  customer: Customer
): Promise<void> {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const manageUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/b/${business.slug}/booking/${booking.id}`;
  const { subject, html } = renderConfirmationEmail({
    businessName: business.name,
    serviceName: service.name,
    startAt: booking.start_at,
    manageUrl,
  });
  await resend.emails.send({
    from: process.env.EMAIL_FROM ?? "onboarding@resend.dev",
    to: customer.email,
    subject,
    html,
  });
}
