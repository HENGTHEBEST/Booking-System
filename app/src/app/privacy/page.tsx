import type { Metadata } from "next";
import { LegalPageShell, LegalSection } from "@/components/LegalPageShell";

export const metadata: Metadata = {
  title: "Privacy Policy — Bookora",
  description: "Bookora's privacy policy.",
};

export default function PrivacyPage() {
  return (
    <LegalPageShell eyebrow="Legal" title="Privacy Policy" pattern={4}>
      <LegalSection title="This page is a placeholder">
        <p>
          Bookora is currently a prototype, and this page is not yet a finished Privacy Policy. Before the
          platform handles real customer or business data, this needs to be written and reviewed by a
          lawyer — covering what data is collected (account, booking, and payment information), how it&apos;s
          stored and for how long, which third parties process it (such as our authentication and payment
          providers), and how you can request access to or deletion of your data.
        </p>
        <p>We&apos;re publishing this placeholder now so the link isn&apos;t dead, not to imply a final policy is in effect.</p>
      </LegalSection>

      <LegalSection title="Questions in the meantime">
        <p>
          If you have a question about what data the prototype stores today, reach out and we&apos;ll
          answer directly rather than point you to boilerplate.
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
