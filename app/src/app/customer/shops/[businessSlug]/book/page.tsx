import { createAdminClient } from "@/lib/supabase/admin";
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentCustomer } from "@/lib/current-customer";
import { BookingWizard } from "@/components/customer/BookingWizard";
import { pickBookableStaff } from "@/lib/bookable-staff";
import { notFound } from "next/navigation";
import type { Staff, ServiceStaff, Service } from "@/lib/types/database";
import { SectionBackground } from "@/components/ui/PageBackground";
import GoldLine from "@/components/GoldLine";

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ businessSlug: string }>;
  searchParams: Promise<{ serviceId: string }>;
}) {
  const { businessSlug } = await params;
  const { serviceId } = await searchParams;
  const supabase = createAdminClient();

  // Kick off everything that doesn't depend on the business row resolving
  // first, so they run concurrently instead of paying a network round-trip
  // each, one after another.
  const customerPromise = getCurrentCustomer();
  const userPromise = createServerClient().then((client) => client.auth.getUser());

  const { data: business } = await supabase.from("businesses").select("*").eq("slug", businessSlug).maybeSingle();
  if (!business) notFound();

  const [{ data: staff }, { data: links }, { data: service }, customer, { data: userData }] = await Promise.all([
    supabase.from("staff").select("*").eq("business_id", business.id),
    supabase.from("service_staff").select("*").eq("service_id", serviceId),
    supabase.from("services").select("*").eq("id", serviceId).eq("business_id", business.id).maybeSingle(),
    customerPromise,
    userPromise,
  ]);
  if (!service) notFound();

  const bookableStaff = pickBookableStaff(
    (staff as Staff[] | null) ?? [],
    serviceId,
    (links as ServiceStaff[] | null) ?? []
  );

  // A customer's first-ever booking has no per-business `customers` row yet
  // (that's only created here, at booking time), so fall back to their auth
  // account's own email/metadata for prefill.
  const prefill = customer
    ? { name: customer.name, email: customer.email, phone: customer.phone ?? "" }
    : userData.user
      ? {
          name: (userData.user.user_metadata?.name as string | undefined) ?? "",
          email: userData.user.email ?? "",
          phone: (userData.user.user_metadata?.phone as string | undefined) ?? "",
        }
      : undefined;

  return (
    <SectionBackground pattern={2} className="min-h-[calc(100vh-73px)]">
      <GoldLine className="pointer-events-none absolute bottom-0 right-0 w-[420px] max-w-[60vw] rotate-[8deg] translate-x-[15%] translate-y-[35%] opacity-[0.12]" />
      <BookingWizard
        businessSlug={businessSlug}
        service={service as Service}
        bookableStaff={bookableStaff}
        cancellationPolicy={business.cancellation_policy}
        prefill={prefill}
      />
    </SectionBackground>
  );
}
