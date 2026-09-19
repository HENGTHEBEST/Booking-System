import { createAdminClient } from "@/lib/supabase/admin";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { CancelBookingButton } from "@/components/booking/CancelBookingButton";
import { notFound } from "next/navigation";
import type { Booking } from "@/lib/types/database";

export default async function ManageBookingPage({
  params,
}: {
  params: Promise<{ businessSlug: string; bookingId: string }>;
}) {
  const { bookingId } = await params;
  const supabase = createAdminClient();
  const { data: booking } = await supabase
    .from("bookings")
    .select("*, services(name), staff(name)")
    .eq("id", bookingId)
    .single();

  if (!booking) notFound();

  const b = booking as Booking & { services: { name: string }; staff: { name: string } };

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <Card className="flex flex-col gap-3">
        <div className="flex justify-between items-center">
          <h1 className="font-display text-xl">{b.services.name}</h1>
          <Badge status={b.status}>{b.status}</Badge>
        </div>
        <p className="text-sm text-muted">with {b.staff.name}</p>
        <p className="text-sm">{new Date(b.start_at).toLocaleString()}</p>
        {b.status !== "cancelled" && <CancelBookingButton bookingId={bookingId} />}
      </Card>
    </main>
  );
}
