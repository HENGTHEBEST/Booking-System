import { BookingWizard } from "@/components/booking/BookingWizard";

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ businessSlug: string }>;
  searchParams: Promise<{ serviceId: string }>;
}) {
  const { businessSlug } = await params;
  const { serviceId } = await searchParams;
  return <BookingWizard businessSlug={businessSlug} serviceId={serviceId} />;
}
