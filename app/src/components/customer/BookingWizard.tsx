"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { AvailabilityCalendar } from "@/components/customer/AvailabilityCalendar";
import { BookingStepper, type BookingStep } from "@/components/customer/BookingStepper";
import type { Staff, Service } from "@/lib/types/database";

interface Slot {
  time: string;
  availableStaffIds: string[];
}

const NO_PREFERENCE = "any" as const;
type StaffChoice = string | typeof NO_PREFERENCE;

const DATE_FORMAT = new Intl.DateTimeFormat(undefined, {
  weekday: "long",
  month: "long",
  day: "numeric",
});
const WEEKDAY_FORMAT = new Intl.DateTimeFormat(undefined, { weekday: "long" });
const MONTH_DAY_FORMAT = new Intl.DateTimeFormat(undefined, { month: "long", day: "numeric" });

function formatTime(time: string) {
  const [h, m] = time.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${period}`;
}

type TimeBucket = "Morning" | "Afternoon" | "Evening";

function bucketFor(time: string): TimeBucket {
  const hour = Number(time.slice(0, 2));
  if (hour < 12) return "Morning";
  if (hour < 17) return "Afternoon";
  return "Evening";
}

function groupSlotsByBucket(slots: Slot[]): Array<[TimeBucket, Slot[]]> {
  const order: TimeBucket[] = ["Morning", "Afternoon", "Evening"];
  const groups = new Map<TimeBucket, Slot[]>();
  for (const slot of slots) {
    const bucket = bucketFor(slot.time);
    groups.set(bucket, [...(groups.get(bucket) ?? []), slot]);
  }
  return order.filter((b) => groups.has(b)).map((b) => [b, groups.get(b)!]);
}

const stepVariants: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 90, damping: 18, mass: 0.8 } },
  exit: { opacity: 0, y: -16, scale: 0.99, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } },
};

const listContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.08 } },
};

const listItem: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.96 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 110, damping: 16 } },
};

const panelVariants: Variants = {
  hidden: { opacity: 0, x: 24 },
  show: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 120, damping: 18 } },
  exit: { opacity: 0, x: 16, transition: { duration: 0.15 } },
};

export function BookingWizard({
  businessSlug,
  service,
  bookableStaff,
  cancellationPolicy,
  prefill,
}: {
  businessSlug: string;
  service: Service;
  bookableStaff: Staff[];
  cancellationPolicy: string | null;
  prefill?: { name: string; email: string; phone: string };
}) {
  const [step, setStep] = useState<BookingStep>("staff");
  const [staffChoice, setStaffChoice] = useState<StaffChoice | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [resolvedStaffId, setResolvedStaffId] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{ bookingId: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const staffFilterId = staffChoice && staffChoice !== NO_PREFERENCE ? staffChoice : null;
  const chosenStaffName =
    staffChoice === NO_PREFERENCE
      ? "Any team member"
      : bookableStaff.find((s) => s.id === staffChoice)?.name;

  useEffect(() => {
    if (!selectedDate || (step !== "date" && step !== "time")) return;
    setLoadingSlots(true);
    const params = new URLSearchParams({ businessSlug, serviceId: service.id, date: selectedDate });
    if (staffFilterId) params.set("staffId", staffFilterId);
    fetch(`/api/availability?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => setSlots(data.slots ?? []))
      .finally(() => setLoadingSlots(false));
  }, [step, businessSlug, service.id, selectedDate, staffFilterId]);

  function chooseStaff(choice: StaffChoice) {
    setStaffChoice(choice);
    setSelectedDate(null);
    setSelectedSlot(null);
    setSelectedTime(null);
    setStep("date");
  }

  function chooseDate(date: string) {
    setSelectedDate(date);
    setSelectedSlot(null);
    setSelectedTime(null);
    setStep("time");
  }

  function selectSlot(slot: Slot) {
    setSelectedSlot(slot);
    setSelectedTime(slot.time);
  }

  function proceedToReview() {
    if (!selectedSlot) return;
    const finalStaffId =
      staffChoice === NO_PREFERENCE
        ? selectedSlot.availableStaffIds[Math.floor(Math.random() * selectedSlot.availableStaffIds.length)]
        : (staffChoice as string);
    setResolvedStaffId(finalStaffId);
    setStep("review");
  }

  async function submit(formData: FormData) {
    setError(null);
    setSubmitting(true);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        businessSlug,
        serviceId: service.id,
        staffId: resolvedStaffId,
        date: selectedDate,
        time: selectedTime,
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
      }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (res.ok) {
      setConfirmation({ bookingId: data.bookingId });
    } else {
      setError(data.error ?? "Could not create booking");
    }
  }

  const resolvedStaff = bookableStaff.find((s) => s.id === resolvedStaffId);
  const priceLabel = `$${(service.price_cents / 100).toFixed(2)}`;
  const isDateTimeStep = step === "date" || step === "time";

  if (confirmation) {
    return (
      <motion.main
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 90, damping: 16 }}
        className="mx-auto max-w-xl px-4 py-28 text-center"
      >
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.15 }}
          className="w-20 h-20 rounded-full bg-ink text-white flex items-center justify-center text-3xl mx-auto mb-8"
        >
          ✓
        </motion.div>
        <h1 className="font-display text-4xl mb-3">You&apos;re booked</h1>
        <p className="text-muted text-lg mb-10">
          {service.name} {selectedDate && `on ${DATE_FORMAT.format(new Date(`${selectedDate}T00:00:00`))}`}
          {selectedTime && ` at ${formatTime(selectedTime)}`}. A confirmation has been sent to your email.
        </p>
        <div className="flex flex-col gap-3 max-w-sm mx-auto">
          <Link href="/customer/bookings">
            <Button className="w-full !py-3 !text-base">View My Bookings</Button>
          </Link>
          <Link href={`/customer/shops/${businessSlug}`}>
            <Button variant="secondary" className="w-full !py-3 !text-base">
              Back to shop
            </Button>
          </Link>
        </div>
      </motion.main>
    );
  }

  return (
    <main className={`mx-auto px-4 py-8 ${isDateTimeStep ? "max-w-4xl" : "max-w-2xl"}`}>
      <Link href={`/customer/shops/${businessSlug}`} className="text-sm text-muted hover:underline">
        ← Back to shop
      </Link>

      <Card className="!bg-cream-surface border-border/60 flex items-center justify-between mt-3 mb-5 !p-4">
        <div>
          <div className="font-display font-semibold text-lg">{service.name}</div>
          <div className="text-sm text-muted mt-0.5">{service.duration_minutes} min</div>
        </div>
        <span className="font-display text-xl">{priceLabel}</span>
      </Card>

      <BookingStepper current={step} />

      <AnimatePresence mode="wait">
        {step === "staff" && (
          <motion.div key="staff" variants={stepVariants} initial="hidden" animate="show" exit="exit">
            <h1 className="font-display text-2xl mb-5">Choose who you&apos;d like to see</h1>
            <motion.div
              variants={listContainer}
              initial="hidden"
              animate="show"
              className="flex flex-col gap-2.5 max-h-[420px] overflow-y-auto pr-1"
            >
              <motion.div variants={listItem}>
                <Card
                  className="flex items-center gap-4 !p-4 cursor-pointer hover:border-border-strong hover-lift transition-colors"
                  onClick={() => chooseStaff(NO_PREFERENCE)}
                >
                  <div className="w-11 h-11 rounded-full bg-cream-surface border border-border/60 flex items-center justify-center text-lg shrink-0">
                    ✦
                  </div>
                  <div>
                    <div className="font-medium text-base">No preference</div>
                    <div className="text-sm text-muted">We&apos;ll match you with the next available team member</div>
                  </div>
                </Card>
              </motion.div>
              {bookableStaff.map((s) => (
                <motion.div key={s.id} variants={listItem}>
                  <Card
                    className="flex items-center gap-4 !p-4 cursor-pointer hover:border-border-strong hover-lift transition-colors"
                    onClick={() => chooseStaff(s.id)}
                  >
                    {s.photo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element -- arbitrary owner-provided URL
                      <img src={s.photo_url} alt={s.name} className="w-11 h-11 rounded-full object-cover shrink-0" />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-ink text-white flex items-center justify-center text-base font-semibold shrink-0">
                        {s.name.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <div className="font-medium text-base">{s.name}</div>
                      {s.role && <div className="text-sm text-muted">{s.role}</div>}
                    </div>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        )}

        {isDateTimeStep && (
          <motion.div key="date-time" variants={stepVariants} initial="hidden" animate="show" exit="exit">
            <button
              type="button"
              onClick={() => setStep("staff")}
              className="text-sm text-muted hover:underline mb-3 block"
            >
              ← Change staff
            </button>
            <p className="text-xs uppercase tracking-widest text-muted font-semibold mb-1">
              {service.name}
              {chosenStaffName && ` · ${chosenStaffName}`} · {service.duration_minutes} min
            </p>
            <h1 className="font-display text-2xl mb-1">Choose your date</h1>
            <p className="text-sm text-muted mb-6">Select an available day for your appointment.</p>

            <div className="grid md:grid-cols-[minmax(0,1fr)_320px] gap-8 items-start">
              <Card className="!p-5 w-fit max-w-full">
                <AvailabilityCalendar
                  businessSlug={businessSlug}
                  serviceId={service.id}
                  staffId={staffFilterId}
                  selectedDate={selectedDate}
                  onSelect={chooseDate}
                />
              </Card>

              <Card className="!p-5 min-h-[360px]">
                {!selectedDate && (
                  <div className="h-full min-h-[300px] flex items-center justify-center text-center px-4">
                    <p className="text-sm text-muted">Select a date to view available times.</p>
                  </div>
                )}

                <AnimatePresence mode="wait">
                  {selectedDate && (
                    <motion.div key={selectedDate} variants={panelVariants} initial="hidden" animate="show" exit="exit">
                      <p className="text-xs uppercase tracking-widest text-muted font-semibold">
                        {WEEKDAY_FORMAT.format(new Date(`${selectedDate}T00:00:00`))}
                      </p>
                      <p className="font-display text-2xl mb-5">
                        {MONTH_DAY_FORMAT.format(new Date(`${selectedDate}T00:00:00`))}
                      </p>

                      {loadingSlots && <p className="text-sm text-muted">Loading times…</p>}
                      {!loadingSlots && slots.length === 0 && (
                        <p className="text-sm text-muted">No times left on this date — pick another date.</p>
                      )}

                      <div className="flex flex-col gap-5 max-h-[380px] overflow-y-auto pr-1">
                        {groupSlotsByBucket(slots).map(([bucket, bucketSlots]) => (
                          <div key={bucket}>
                            <p className="text-[11px] uppercase tracking-wider text-muted font-semibold mb-2">
                              {bucket}
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                              {bucketSlots.map((s) => {
                                const isSelected = selectedSlot?.time === s.time;
                                return (
                                  <button
                                    key={s.time}
                                    type="button"
                                    onClick={() => selectSlot(s)}
                                    className={`rounded-md border px-3 py-2.5 text-sm font-medium transition-colors active:scale-[0.97] ${
                                      isSelected
                                        ? "bg-ink text-cream-surface border-ink"
                                        : "border-border-strong text-ink hover:border-ink"
                                    }`}
                                  >
                                    {formatTime(s.time)}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>

                      {slots.length > 0 && (
                        <Button
                          className="w-full mt-6"
                          disabled={!selectedSlot}
                          onClick={proceedToReview}
                        >
                          Continue →
                        </Button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            </div>
          </motion.div>
        )}

        {step === "review" && selectedDate && selectedTime && (
          <motion.div key="review" variants={stepVariants} initial="hidden" animate="show" exit="exit">
            <button
              type="button"
              onClick={() => setStep("time")}
              className="text-sm text-muted hover:underline mb-3 block"
            >
              ← Change time
            </button>
            <h1 className="font-display text-2xl mb-5">Review &amp; confirm</h1>

            <Card className="!bg-cream-surface border-border/60 flex flex-col gap-2 mb-4 !p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Service</span>
                <span className="font-medium">{service.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">With</span>
                <span className="font-medium">{resolvedStaff?.name ?? "Assigned team member"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Date</span>
                <span className="font-medium">{DATE_FORMAT.format(new Date(`${selectedDate}T00:00:00`))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Time</span>
                <span className="font-medium">{formatTime(selectedTime)}</span>
              </div>
              <div className="flex justify-between border-t border-border/60 pt-2 mt-1">
                <span className="text-muted">Price</span>
                <span className="font-display text-lg">{priceLabel}</span>
              </div>
            </Card>

            <Card className="flex flex-col gap-3 !p-4">
              {cancellationPolicy && <p className="text-sm text-muted">{cancellationPolicy}</p>}
              {error && <p className="text-sm text-danger">{error}</p>}
              <form action={submit} className="flex flex-col gap-3">
                <Input name="name" placeholder="Your name" defaultValue={prefill?.name} required />
                <Input name="email" type="email" placeholder="Email" defaultValue={prefill?.email} required />
                <Input name="phone" placeholder="Phone" defaultValue={prefill?.phone} />
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Confirming…" : "Confirm booking"}
                </Button>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
