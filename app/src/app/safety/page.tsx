import type { Metadata } from "next";
import { LegalPageShell, LegalSection } from "@/components/LegalPageShell";

export const metadata: Metadata = {
  title: "Safety — Bookora",
  description: "How Bookora approaches trust and safety for customers and businesses on the platform.",
};

export default function SafetyPage() {
  return (
    <LegalPageShell eyebrow="Support" title="Safety at Bookora" pattern={2}>
      <LegalSection title="Verified businesses">
        <p>
          Every business on Bookora creates an account tied to a real owner and is responsible for the
          accuracy of its listings, pricing, and availability. We review reported listings and remove
          accounts that violate our standards.
        </p>
      </LegalSection>

      <LegalSection title="Secure payments">
        <p>
          Deposits and payments are processed through our payment provider — Bookora never stores your
          full card details. Only pay through the booking flow; a business asking you to pay outside the
          platform loses your payment protection.
        </p>
      </LegalSection>

      <LegalSection title="Your booking, your record">
        <p>
          Every confirmed booking, cancellation, and payment is timestamped and kept on your account, so
          there&apos;s always a clear record of what was agreed if a dispute comes up.
        </p>
      </LegalSection>

      <LegalSection title="Reporting a concern">
        <p>
          If a business misrepresents a service, a payment looks wrong, or you feel unsafe at an
          appointment, tell us right away. We take reports seriously and will follow up promptly.
        </p>
        <p className="text-stone-900">
          <a href="mailto:trust@bookora.app" className="underline underline-offset-4 hover:text-stone-600">
            trust@bookora.app
          </a>
        </p>
      </LegalSection>

      <LegalSection title="In an emergency">
        <p>
          Bookora is not an emergency service. If you or someone else is in immediate danger, contact
          local emergency services first.
        </p>
      </LegalSection>
    </LegalPageShell>
  );
}
