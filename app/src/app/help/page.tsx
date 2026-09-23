import type { Metadata } from "next";
import { LegalPageShell, LegalSection } from "@/components/LegalPageShell";

export const metadata: Metadata = {
  title: "Help Center — Bookora",
  description: "Answers to common questions about booking, rescheduling, payments, and working with businesses on Bookora.",
};

const FAQS: { question: string; answer: string }[] = [
  {
    question: "How do I book an experience or service?",
    answer:
      "Browse the marketplace, open a business's page, and choose a service and time slot. You'll confirm your details and, if the business requires one, pay a deposit to secure the reservation.",
  },
  {
    question: "Can I reschedule or cancel a booking?",
    answer:
      "Yes. Open the booking from your account and choose Reschedule or Cancel. Each business sets its own cancellation window and policy, shown on the booking confirmation — check there for deadlines and any fees.",
  },
  {
    question: "What happens if I miss my appointment?",
    answer:
      "A missed appointment is marked as a no-show by the business. Depending on the business's policy, any deposit paid may not be refunded. If you know you can't make it, cancel as early as possible.",
  },
  {
    question: "How do deposits and payments work?",
    answer:
      "Some services require a deposit to confirm the booking; the remainder is typically paid at the appointment. Deposit amounts and refund rules are set per business and shown before you confirm.",
  },
  {
    question: "How do I list my business on Bookora?",
    answer:
      "Create a business account from the sign-up page and choose the business role. You'll be able to add your services, staff, and availability, then start accepting bookings right away.",
  },
  {
    question: "Who do I contact if something goes wrong with a booking?",
    answer:
      "Start with the business directly — most issues (timing, service details, refunds) are resolved fastest that way. If you can't reach a resolution, reach out through our contact page and we'll help mediate.",
  },
];

export default function HelpCenterPage() {
  return (
    <LegalPageShell eyebrow="Support" title="Help Center" pattern={1}>
      <LegalSection title="Frequently asked questions">
        <div className="flex flex-col divide-y divide-stone-200">
          {FAQS.map((faq) => (
            <details key={faq.question} className="group py-5 first:pt-0">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-stone-900 marker:content-none">
                {faq.question}
                <span className="shrink-0 text-stone-400 transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">{faq.answer}</p>
            </details>
          ))}
        </div>
      </LegalSection>

      <LegalSection title="Still need help?">
        <p>
          If you can&apos;t find what you&apos;re looking for here, reach out and we&apos;ll get back to you as
          soon as we can.
        </p>
        <p className="text-stone-900">
          <a href="mailto:support@bookora.app" className="underline underline-offset-4 hover:text-stone-600">
            support@bookora.app
          </a>
        </p>
      </LegalSection>
    </LegalPageShell>
  );
}
