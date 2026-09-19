"use client";
import { useState } from "react";
import type { PaymentStatus } from "@/lib/types/database";

export function nextPaymentStatus(current: PaymentStatus): PaymentStatus {
  const order: PaymentStatus[] = ["unpaid", "deposit_paid", "paid"];
  return order[(order.indexOf(current) + 1) % order.length];
}

const labels: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  deposit_paid: "Deposit paid",
  paid: "Paid in full",
};

export function PaymentStatusToggle({
  bookingId,
  initialStatus,
}: {
  bookingId: string;
  initialStatus: PaymentStatus;
}) {
  const [status, setStatus] = useState(initialStatus);

  async function handleClick() {
    const next = nextPaymentStatus(status);
    setStatus(next);
    await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "set_payment_status", payment_status: next }),
    });
  }

  return (
    <button
      onClick={handleClick}
      className="text-xs border border-border rounded px-2 py-1 hover:bg-surface"
    >
      {labels[status]}
    </button>
  );
}
