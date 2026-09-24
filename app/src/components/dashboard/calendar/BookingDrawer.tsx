"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { clsx } from "clsx";
import { Badge } from "@/components/ui/Badge";
import { PaymentStatusToggle } from "@/components/booking/PaymentStatusToggle";
import { formatClock, formatDayHeading } from "@/lib/calendar";
import { Menu, type MenuItem } from "./Menu";
import { ACTION_ICON, ACTION_LABEL, primaryActionFor, secondaryActionsFor, settledLabel } from "./bookingActions";
import type { ActionResult, BookingAction, CalendarBooking, StaffOption } from "./types";
import type { DrawerSection } from "./RowActions";

const PAYMENT_LABEL: Record<CalendarBooking["paymentStatus"], string> = {
  unpaid: "Unpaid",
  deposit_paid: "Deposit paid",
  paid: "Paid in full",
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="text-[10px] font-semibold uppercase tracking-widest text-muted">{label}</div>
      <div className="text-sm text-ink">{children}</div>
    </div>
  );
}

/**
 * Right-hand inspector for one booking. Everything an owner needs to read or
 * change lives here, so the schedule underneath never has to be navigated away
 * from.
 */
export function BookingDrawer({
  booking,
  section,
  staff,
  nowISO,
  pending,
  onClose,
  onAction,
  onReschedule,
  onChangeStaff,
  onUpdateNote,
}: {
  booking: CalendarBooking | null;
  section: DrawerSection;
  staff: StaffOption[];
  nowISO: string;
  pending: boolean;
  onClose: () => void;
  onAction: (bookingId: string, action: BookingAction) => void;
  onReschedule: (bookingId: string, date: string, time: string) => Promise<ActionResult>;
  onChangeStaff: (bookingId: string, staffId: string) => Promise<ActionResult>;
  onUpdateNote: (bookingId: string, note: string) => Promise<ActionResult>;
}) {
  const [openPanel, setOpenPanel] = useState<DrawerSection>(section);
  const [error, setError] = useState<string | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [staffId, setStaffId] = useState("");
  const [note, setNote] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);

  // Re-seed the editors whenever a different booking, or a different entry
  // point into the same booking, opens the drawer.
  useEffect(() => {
    if (!booking) return;
    setOpenPanel(section);
    setError(null);
    setDate(booking.startAt.slice(0, 10));
    setTime(booking.startAt.slice(11, 16));
    setStaffId(booking.staffId);
    setNote(booking.notes ?? "");
  }, [booking, section]);

  useEffect(() => {
    if (!booking) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    closeRef.current?.focus();
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [booking, onClose]);

  async function run(work: () => Promise<ActionResult>) {
    setError(null);
    const result = await work();
    if (!result.ok) setError(result.error);
    else setOpenPanel("details");
  }

  const primary = booking ? primaryActionFor(booking, nowISO) : null;
  const settled = booking ? settledLabel(booking) : null;

  const moreItems: MenuItem[] = booking
    ? [
        { key: "reschedule", label: "Reschedule", icon: "event_repeat", onSelect: () => setOpenPanel("reschedule") },
        { key: "staff", label: "Change staff", icon: "switch_account", onSelect: () => setOpenPanel("staff") },
        {
          key: "note",
          label: booking.notes ? "Edit note" : "Add note",
          icon: "sticky_note_2",
          onSelect: () => setOpenPanel("note"),
        },
        { type: "separator", key: "sep" },
        ...secondaryActionsFor(booking, nowISO).map((action) => ({
          key: action,
          label: ACTION_LABEL[action],
          icon: ACTION_ICON[action],
          danger: action === "cancel",
          onSelect: () => onAction(booking.id, action),
        })),
      ]
    : [];

  return (
    <AnimatePresence>
      {booking && (
        <>
          <motion.div
            key="scrim"
            className="fixed inset-0 z-40 bg-ink/20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
          />
          <motion.aside
            key="drawer"
            role="dialog"
            aria-label="Booking details"
            aria-modal="true"
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-[420px] flex-col border-l border-border bg-surface"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 260, damping: 30 }}
          >
            <header className="flex items-center justify-between border-b border-border px-6 py-4">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-muted">Booking details</span>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close booking details"
                className="flex h-8 w-8 items-center justify-center rounded text-muted transition-colors hover:bg-surface2 hover:text-ink"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              <h2 className="font-display text-2xl font-semibold leading-tight text-ink">{booking.customerName}</h2>
              <p className="mt-1 text-sm text-muted">{booking.serviceName}</p>

              <div className="mt-5 flex flex-col gap-4 border-t border-border pt-5">
                <Field label="When">
                  {formatDayHeading(booking.startAt.slice(0, 10))}
                  <div className="text-muted">
                    {formatClock(booking.startAt)} – {formatClock(booking.endAt)} · {booking.durationMinutes} min
                  </div>
                </Field>
                <Field label="Practitioner">{booking.staffName}</Field>
                <Field label="Status">
                  <Badge status={booking.status}>{booking.status.replace("_", "-")}</Badge>
                </Field>
                <Field label="Payment">
                  <div className="flex flex-wrap items-center gap-2">
                    <span>${(booking.priceCents / 100).toFixed(2)}</span>
                    <span className="text-border-strong">·</span>
                    <span className="text-muted">{PAYMENT_LABEL[booking.paymentStatus]}</span>
                    <PaymentStatusToggle bookingId={booking.id} initialStatus={booking.paymentStatus} />
                  </div>
                </Field>
                <Field label="Customer">
                  <div className="flex flex-col gap-0.5 text-muted">
                    {booking.customerPhone && <span>{booking.customerPhone}</span>}
                    {booking.customerEmail && <span className="break-all">{booking.customerEmail}</span>}
                    {!booking.customerPhone && !booking.customerEmail && <span>No contact on file</span>}
                  </div>
                </Field>
                <Field label="Notes">
                  <span className={clsx(!booking.notes && !booking.customerNotes && "text-muted")}>
                    {booking.notes || booking.customerNotes || "No notes"}
                  </span>
                </Field>
              </div>

              {openPanel === "reschedule" && (
                <EditorPanel title="Reschedule" onCancel={() => setOpenPanel("details")}>
                  <div className="flex gap-2">
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="flex-1 rounded border border-border bg-surface px-2.5 py-2 text-sm text-ink"
                    />
                    <input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-[120px] rounded border border-border bg-surface px-2.5 py-2 text-sm text-ink"
                    />
                  </div>
                  <SaveButton
                    pending={pending}
                    onClick={() => run(() => onReschedule(booking.id, date, time))}
                    label="Move booking"
                  />
                </EditorPanel>
              )}

              {openPanel === "staff" && (
                <EditorPanel title="Change staff" onCancel={() => setOpenPanel("details")}>
                  <select
                    value={staffId}
                    onChange={(e) => setStaffId(e.target.value)}
                    aria-label="Practitioner"
                    className="w-full rounded border border-border bg-surface px-2.5 py-2 text-sm text-ink"
                  >
                    {staff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <SaveButton
                    pending={pending}
                    onClick={() => run(() => onChangeStaff(booking.id, staffId))}
                    label="Reassign"
                  />
                </EditorPanel>
              )}

              {openPanel === "note" && (
                <EditorPanel title="Note" onCancel={() => setOpenPanel("details")}>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={3}
                    placeholder="Anything the team should know"
                    aria-label="Booking note"
                    className="w-full rounded border border-border bg-surface px-2.5 py-2 text-sm text-ink placeholder:text-placeholder"
                  />
                  <SaveButton
                    pending={pending}
                    onClick={() => run(() => onUpdateNote(booking.id, note))}
                    label="Save note"
                  />
                </EditorPanel>
              )}

              {error && <p className="mt-4 text-xs text-danger">{error}</p>}
            </div>

            <footer className="flex items-center gap-2 border-t border-border px-6 py-4">
              {primary ? (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => onAction(booking.id, primary)}
                  className="flex-1 rounded bg-ink px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-black active:scale-[0.99] disabled:opacity-40"
                >
                  {ACTION_LABEL[primary]}
                </button>
              ) : (
                <span className="flex flex-1 items-center gap-1.5 text-sm text-muted">
                  {settled && <span className="material-symbols-outlined text-[18px]">{settled.icon}</span>}
                  {settled ? settled.text : "Nothing due yet"}
                </span>
              )}
              <Menu
                ariaLabel="More booking actions"
                align="right"
                trigger={
                  <span className="flex items-center gap-1.5 px-3 text-xs font-medium">
                    <span className="material-symbols-outlined text-[18px]">more_horiz</span>
                    More
                  </span>
                }
                triggerClassName="h-10"
                items={moreItems}
              />
            </footer>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function EditorPanel({
  title,
  onCancel,
  children,
}: {
  title: string;
  onCancel: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-5 flex flex-col gap-3 rounded-md border border-border bg-bg p-4">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-muted">{title}</span>
        <button type="button" onClick={onCancel} className="text-[11px] text-muted hover:text-ink">
          Cancel
        </button>
      </div>
      {children}
    </div>
  );
}

function SaveButton({ pending, onClick, label }: { pending: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      disabled={pending}
      onClick={onClick}
      className="self-start rounded border border-ink bg-ink px-3 py-1.5 text-xs font-semibold text-white transition-all hover:bg-black active:scale-[0.98] disabled:opacity-40"
    >
      {label}
    </button>
  );
}
