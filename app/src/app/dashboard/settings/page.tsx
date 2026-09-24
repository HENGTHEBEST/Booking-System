import { redirect } from "next/navigation";
import { getCurrentBusiness } from "@/lib/current-business";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { BusinessProfileForm } from "@/components/dashboard/BusinessProfileForm";
import { SectionBackground } from "@/components/ui/PageBackground";
import { updateBusinessProfile } from "./actions";

export default async function SettingsPage() {
  const business = await getCurrentBusiness();
  if (!business) redirect("/login");

  return (
    <SectionBackground pattern={1} tint={false} opacity={0.12} className="-m-8 p-8">
      <div className="flex flex-col gap-8">
        <PageHeader
          eyebrow="Business profile"
          title="Settings"
          description="Edit how your business appears to customers browsing the marketplace and booking your services."
        />

        <div className="max-w-2xl">
          <Card>
            <BusinessProfileForm business={business} action={updateBusinessProfile} />
          </Card>
        </div>
      </div>
    </SectionBackground>
  );
}
