import { createAdminClient } from "@/lib/supabase/admin";
import { createServerClient } from "@/lib/supabase/server";
import { getCurrentCustomer } from "@/lib/current-customer";
import { BookingWizard } from "@/components/customer/BookingWizard";
import { pickBookableStaff } from "@/lib/bookable-staff";
import { notFound } from "next/navigation";
import type { Staff, ServiceStaff } from "@/lib/types/database";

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

  const { data: business } = await supabase.from("businesses").select("*").eq("slug", businessSlug).maybeSingle();
  if (!business) notFound();

  const { data: staff } = await supabase.from("staff").select("*").eq("business_id", business.id);
  const { data: links } = await supabase.from("service_staff").select("*").eq("service_id", serviceId);
  const bookableStaff = pickBookableStaff(
    (staff as Staff[] | null) ?? [],
    serviceId,
    (links as ServiceStaff[] | null) ?? []
  );

  const customer = await getCurrentCustomer();

  // A customer's first-ever booking has no per-business `customers` row yet
  // (that's only created here, at booking time), so fall back to their auth
  // account's own email/metadata for prefill.
  const sessionClient = await createServerClient();
  const { data: userData } = await sessionClient.auth.getUser();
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
    <BookingWizard
      businessSlug={businessSlug}
      serviceId={serviceId}
      bookableStaff={bookableStaff}
      cancellationPolicy={business.cancellation_policy}
      prefill={prefill}
    />
  );
}
