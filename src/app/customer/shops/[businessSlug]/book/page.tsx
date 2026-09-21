import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentCustomer } from "@/lib/current-customer";
import { BookingWizard, pickBookableStaff } from "@/components/customer/BookingWizard";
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

  return (
    <BookingWizard
      businessSlug={businessSlug}
      serviceId={serviceId}
      bookableStaff={bookableStaff}
      cancellationPolicy={business.cancellation_policy}
      prefill={customer ? { name: customer.name, email: customer.email, phone: customer.phone ?? "" } : undefined}
    />
  );
}
