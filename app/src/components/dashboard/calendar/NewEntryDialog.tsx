"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { TimeBlockKind } from "@/lib/types/database";
import type { ActionResult, ServiceOption, StaffOption } from "./types";

export type NewEntryKind = "booking" | TimeBlockKind;

const TITLE: Record<NewEntryKind, string> = {
  booking: "New booking",
  block: "Block time",
  break: "Staff break",
  time_off: "Time off",
};

const DESCRIPTION: Record<NewEntryKind, string> = {
  booking: "Added by the business, so it is confirmed straight away.",
  block: "Holds the slot and hides it from customer availability.",
  break: "A recurring-free, one-off break for a single practitioner.",
  time_off: "A full day or more away from the schedule.",
};

const inputClass =
  "w-full rounded border border-border bg-surface px-2.5 py-2 text-sm text-ink placeholder:text-placeholder";

function Labelled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[10px] font-semibold uppercase tracking-widest text-muted">{label}</span>
      {children}
    </label>
  );
}

/** Modal behind the + New menu: one form per kind of thing the calendar holds. */
export function NewEntryDialog({
  kind,
  defaultDate,
  staff,
  services,
  pending,
  onClose,
  onCreateBooking,
  onCreateBlock,
}: {
  kind: NewEntryKind | null;
  defaultDate: string;
  staff: StaffOption[];
  services: ServiceOption[];
  pending: boolean;
  onClose: () => void;
  onCreateBooking: (input: {
    serviceId: string;
    staffId: string;
    date: string;
    time: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    notes: string;
  }) => Promise<ActionResult>;
  onCreateBlock: (input: {
    kind: TimeBlockKind;
    staffId: string | null;
    title: string;
    startDate: string;
    endDate: string;
    startTime: string;
    endTime: string;
    allDay: boolean;
  }) => Promise<ActionResult>;
}) {
  const [error, setError] = useState<string | null>(null);
  const [serviceId, setServiceId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [date, setDate] = useState(defaultDate);
  const [endDate, setEndDate] = useState(defaultDate);
  const [time, setTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [title, setTitle] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!kind) return;
    setError(null);
    setDate(defaultDate);
    setEndDate(defaultDate);
    setServiceId(services[0]?.id ?? "");
    // Blocked time defaults to the whole business; everything else needs a person.
    setStaffId(kind === "block" ? "" : (staff[0]?.id ?? ""));
    setTitle("");
    setCustomerName("");
    setCustomerEmail("");
    setCustomerPhone("");
    setNotes("");
  }, [kind, defaultDate, services, staff]);

  useEffect(() => {
    if (!kind) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [kind, onClose]);

  const allDay = kind === "time_off";

  async function submit() {
    if (!kind) return;
    setError(null);

    if (kind === "booking") {
      if (!serviceId || !staffId) return setError("Pick a service and a practitioner.");
      if (!customerName.trim() || !customerEmail.trim()) return setError("The customer needs a name and an email.");
      const result = await onCreateBooking({
        serviceId,
        staffId,
        date,
        time,
        customerName,
        customerEmail,
        customerPhone,
        notes,
      });
      if (!result.ok) return setError(result.error);
      onClose();
      return;
    }

    if (kind !== "block" && !staffId) return setError("Pick a practitioner.");
    const result = await onCreateBlock({
      kind,
      staffId: staffId || null,
      title,
      startDate: date,
      endDate: allDay ? endDate : date,
      startTime: time,
      endTime,
      allDay,
    });
    if (!result.ok) return setError(result.error);
    onClose();
  }

  const selectedService = services.find((s) => s.id === serviceId);

  return (
    <AnimatePresence>
      {kind && (
        <>
          <motion.div
            key="scrim"
            className="fixed inset-0 z-40 bg-ink/25"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
          />
          <motion.div
            key="dialog"
            role="dialog"
            aria-modal="true"
            aria-label={TITLE[kind]}
            className="fixed left-1/2 top-1/2 z-50 flex max-h-[85vh] w-[min(520px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col rounded-md border border-border bg-surface"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.16 }}
          >
            <header className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">{TITLE[kind]}</h2>
                <p className="mt-0.5 text-xs text-muted">{DESCRIPTION[kind]}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded text-muted transition-colors hover:bg-surface2 hover:text-ink"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </header>

            <div className="flex flex-col gap-4 overflow-y-auto px-6 py-5">
              {kind === "booking" && (
                <>
                  <Labelled label="Service">
                    <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} className={inputClass}>
                      {services.length === 0 && <option value="">No services yet</option>}
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} · {s.durationMinutes}m · ${(s.priceCents / 100).toFixed(2)}
                        </option>
                      ))}
                    </select>
                  </Labelled>
                  <Labelled label="Practitioner">
                    <select value={staffId} onChange={(e) => setStaffId(e.target.value)} className={inputClass}>
                      {staff.length === 0 && <option value="">No staff yet</option>}
                      {staff.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </Labelled>
                </>
              )}

              {kind !== "booking" && (
                <Labelled label={kind === "block" ? "Applies to" : "Practitioner"}>
                  <select value={staffId} onChange={(e) => setStaffId(e.target.value)} className={inputClass}>
                    {kind === "block" && <option value="">Whole business</option>}
                    {staff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </Labelled>
              )}

              <div className="grid grid-cols-2 gap-3">
                <Labelled label={allDay ? "First day" : "Date"}>
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
                </Labelled>
                {allDay ? (
                  <Labelled label="Last day">
                    <input
                      type="date"
                      value={endDate}
                      min={date}
                      onChange={(e) => setEndDate(e.target.value)}
                      className={inputClass}
                    />
                  </Labelled>
                ) : (
                  <Labelled label="Start time">
                    <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={inputClass} />
                  </Labelled>
                )}
              </div>

              {kind !== "booking" && !allDay && (
                <Labelled label="End time">
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className={inputClass}
                  />
                </Labelled>
              )}

              {kind === "booking" && selectedService && (
                <p className="text-xs text-muted">
                  Ends at {addMinutesLabel(time, selectedService.durationMinutes)} · {selectedService.durationMinutes}{" "}
                  minutes.
                </p>
              )}

              {kind !== "booking" && (
                <Labelled label="Label">
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={kind === "break" ? "Lunch" : "Reason"}
                    className={inputClass}
                  />
                </Labelled>
              )}

              {kind === "booking" && (
                <>
                  <Labelled label="Customer name">
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className={inputClass}
                    />
                  </Labelled>
                  <div className="grid grid-cols-2 gap-3">
                    <Labelled label="Email">
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        className={inputClass}
                      />
                    </Labelled>
                    <Labelled label="Phone">
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className={inputClass}
                      />
                    </Labelled>
                  </div>
                  <Labelled label="Note">
                    <textarea
                      value={notes}
                      rows={2}
                      onChange={(e) => setNotes(e.target.value)}
                      className={inputClass}
                    />
                  </Labelled>
                </>
              )}

              {error && <p className="text-xs text-danger">{error}</p>}
            </div>

            <footer className="flex items-center justify-end gap-2 border-t border-border px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded border border-border px-4 py-2 text-sm text-ink transition-colors hover:bg-surface2"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={submit}
                className="rounded bg-ink px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-black active:scale-[0.99] disabled:opacity-40"
              >
                {kind === "booking" ? "Create booking" : `Add ${TITLE[kind].toLowerCase()}`}
              </button>
            </footer>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function addMinutesLabel(time: string, minutes: number): string {
  const [h, m] = time.split(":").map(Number);
  const total = (h * 60 + m + minutes) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
