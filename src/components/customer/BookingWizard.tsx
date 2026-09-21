"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import type { Staff, ServiceStaff } from "@/lib/types/database";

export function pickBookableStaff(
  allStaff: Staff[],
  serviceId: string,
  serviceStaffLinks: ServiceStaff[]
): Staff[] {
  const linksForService = serviceStaffLinks.filter((l) => l.service_id === serviceId);
  if (linksForService.length === 0) return allStaff;
  const allowedIds = new Set(linksForService.map((l) => l.staff_id));
  return allStaff.filter((s) => allowedIds.has(s.id));
}

interface Slot {
  time: string;
  availableStaffIds: string[];
}

export function BookingWizard({
  businessSlug,
  serviceId,
  bookableStaff,
  cancellationPolicy,
  prefill,
}: {
  businessSlug: string;
  serviceId: string;
  bookableStaff: Staff[];
  cancellationPolicy: string | null;
  prefill?: { name: string; email: string; phone: string };
}) {
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(
    bookableStaff.length === 1 ? bookableStaff[0].id : null
  );
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [step, setStep] = useState<"staff" | "time" | "details" | "confirmed">(
    selectedStaffId ? "time" : "staff"
  );
  const [confirmation, setConfirmation] = useState<{ bookingId: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedStaffId) return;
    fetch(`/api/availability?businessSlug=${businessSlug}&serviceId=${serviceId}&staffId=${selectedStaffId}&date=${date}`)
      .then((r) => r.json())
      .then((data) => setSlots(data.slots ?? []));
  }, [businessSlug, serviceId, selectedStaffId, date]);

  async function submit(formData: FormData) {
    setError(null);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        businessSlug,
        serviceId,
        staffId: selectedStaffId,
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
    } else {
      setError(data.error ?? "Could not create booking");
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
      {step === "staff" && (
        <>
          <h1 className="font-display text-2xl mb-6">Choose who you&apos;d like to see</h1>
          <div className="flex flex-col gap-2">
            {bookableStaff.map((s) => (
              <Card
                key={s.id}
                className="flex items-center gap-3 cursor-pointer hover:border-border-strong transition-colors"
                onClick={() => {
                  setSelectedStaffId(s.id);
                  setStep("time");
                }}
              >
                {s.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element -- arbitrary owner-provided URL
                  <img src={s.photo_url} alt={s.name} className="w-10 h-10 rounded-full object-cover shrink-0" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-ink text-white flex items-center justify-center text-sm font-semibold shrink-0">
                    {s.name.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="font-medium">{s.name}</div>
                  {s.role && <div className="text-sm text-muted">{s.role}</div>}
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {step !== "staff" && (
        <>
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
            <Card className="flex flex-col gap-3">
              {cancellationPolicy && <p className="text-sm text-muted">{cancellationPolicy}</p>}
              {error && <p className="text-sm text-danger">{error}</p>}
              <form action={submit} className="flex flex-col gap-3">
                <Input name="name" placeholder="Your name" defaultValue={prefill?.name} required />
                <Input name="email" type="email" placeholder="Email" defaultValue={prefill?.email} required />
                <Input name="phone" placeholder="Phone" defaultValue={prefill?.phone} />
                <Button type="submit">Confirm booking</Button>
              </form>
            </Card>
          )}
        </>
      )}
    </main>
  );
}
