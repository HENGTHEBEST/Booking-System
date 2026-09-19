import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { BookingStatus, PaymentStatus } from "@/lib/types/database";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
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
