import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentBusiness } from "@/lib/current-business";
import type { BookingStatus, PaymentStatus } from "@/lib/types/database";

async function authorizeCaller(bookingId: string) {
  const sessionClient = await createServerClient();
  const { data: userData } = await sessionClient.auth.getUser();
  if (!userData.user) return { ok: false as const, status: 401 as const };

  const admin = createAdminClient();
  const { data: booking } = await admin.from("bookings").select("*").eq("id", bookingId).maybeSingle();
  if (!booking) return { ok: false as const, status: 404 as const };

  const business = await getCurrentBusiness();
  if (business && business.id === booking.business_id) {
    return { ok: true as const, role: "business" as const, booking };
  }

  const { data: customer } = await admin
    .from("customers")
    .select("*")
    .eq("id", booking.customer_id)
    .maybeSingle();
  if (customer && customer.user_id === userData.user.id) {
    return { ok: true as const, role: "customer" as const, booking };
  }

  return { ok: false as const, status: 403 as const };
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();

  const auth = await authorizeCaller(id);
  if (!auth.ok) return NextResponse.json({ error: "Not authorized" }, { status: auth.status });

  const supabase = createAdminClient();

  if (body.action === "cancel") {
    const { data, error } = await supabase
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", id)
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
  }

  if (body.action === "set_payment_status") {
    if (auth.role !== "business") {
      return NextResponse.json({ error: "Only the business can update payment status" }, { status: 403 });
    }
    const updates: { payment_status: PaymentStatus; status?: BookingStatus } = {
      payment_status: body.payment_status,
    };
    if (body.payment_status === "deposit_paid" || body.payment_status === "paid") {
      const { data: current } = await supabase.from("bookings").select("status").eq("id", id).single();
      if (current?.status === "pending") updates.status = "confirmed";
    }
    const { data, error } = await supabase.from("bookings").update(updates).eq("id", id).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
