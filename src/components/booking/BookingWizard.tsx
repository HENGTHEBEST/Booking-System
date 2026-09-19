"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

interface Slot {
  time: string;
  availableStaffIds: string[];
}

export function BookingWizard({ businessSlug, serviceId }: { businessSlug: string; serviceId: string }) {
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [step, setStep] = useState<"time" | "details" | "confirmed">("time");
  const [confirmation, setConfirmation] = useState<{ bookingId: string } | null>(null);

  useEffect(() => {
    fetch(`/api/availability?businessSlug=${businessSlug}&serviceId=${serviceId}&date=${date}`)
      .then((r) => r.json())
      .then((data) => setSlots(data.slots ?? []));
  }, [businessSlug, serviceId, date]);

  async function submit(formData: FormData) {
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        businessSlug,
        serviceId,
        date,
        time: selectedTime,
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setConfirmation({ bookingId: data.bookingId });
      setStep("confirmed");
    }
  }

  if (step === "confirmed" && confirmation) {
    return (
      <main className="mx-auto max-w-md px-4 py-16">
        <h1 className="font-display text-2xl mb-2">You&apos;re booked</h1>
        <p className="text-muted">Check your email for confirmation details.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-2xl mb-6">Pick a time</h1>
      <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mb-4" />
      <div className="grid grid-cols-3 gap-2 mb-6">
        {slots.map((s) => (
          <Button
            key={s.time}
            variant={selectedTime === s.time ? "primary" : "secondary"}
            onClick={() => {
              setSelectedTime(s.time);
              setStep("details");
            }}
          >
            {s.time}
          </Button>
        ))}
      </div>
      {step === "details" && (
        <Card>
          <form action={submit} className="flex flex-col gap-3">
            <Input name="name" placeholder="Your name" required />
            <Input name="email" type="email" placeholder="Email" required />
            <Input name="phone" placeholder="Phone" />
            <Button type="submit">Confirm booking</Button>
          </form>
        </Card>
      )}
    </main>
  );
}
