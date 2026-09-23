import type { Metadata } from "next";
import { LegalPageShell, LegalSection } from "@/components/LegalPageShell";

export const metadata: Metadata = {
  title: "Terms of Service — Bookora",
  description: "Bookora's terms of service.",
};

export default function TermsPage() {
  return (
    <LegalPageShell eyebrow="Legal" title="Terms of Service" pattern={3}>
      <LegalSection title="This page is a placeholder">
        <p>
          Bookora is currently a prototype, and this page is not yet a finished Terms of Service. Before
          the platform is used to process real bookings or payments, this text needs to be written and
          reviewed by a lawyer familiar with Cambodian and any applicable cross-border commerce law —
          covering account terms, booking and cancellation obligations, payment and deposit handling,
          business-listing responsibilities, liability limits, and dispute resolution.
        </p>
        <p>We&apos;re publishing this placeholder now so the link isn&apos;t dead, not to imply final terms are in effect.</p>
      </LegalSection>

      <LegalSection title="Questions in the meantime">
        <p>
          If you have a question about how the prototype works today, reach out and we&apos;ll answer
          directly rather than point you to boilerplate.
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
