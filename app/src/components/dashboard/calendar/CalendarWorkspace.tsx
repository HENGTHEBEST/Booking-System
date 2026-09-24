"use client";
import { useMemo, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  changeBookingStaff,
  createManualBooking,
  createTimeBlock,
  deleteTimeBlock,
  rescheduleBooking,
  updateBookingNote,
  updateBookingStatus,
} from "@/app/dashboard/calendar/actions";
import { startOfWeek, shiftByView, todayISODate, type CalendarViewMode } from "@/lib/calendar";
import { CalendarToolbar } from "./CalendarToolbar";
import { CalendarFilters } from "./CalendarFilters";
import { CalendarSummary } from "./CalendarSummary";
import { DayLedger } from "./DayLedger";
import { WeekGrid } from "./WeekGrid";
import { MonthGrid } from "./MonthGrid";
import { BookingDrawer } from "./BookingDrawer";
import { NewEntryDialog, type NewEntryKind } from "./NewEntryDialog";
import type { DrawerSection } from "./RowActions";
import { summarize } from "./summary";
import {
  EMPTY_FILTERS,
  matchesFilters,
  type BookingAction,
  type CalendarBlock,
  type CalendarBooking,
  type CalendarFilterState,
  type ServiceOption,
  type StaffOption,
} from "./types";

/**
 * Holds the calendar together: the view and the date live in the URL (the
 * server decides what to load), while filtering, the drawer and the new-entry
 * dialog stay client-side so the owner never loses their place in the day.
 */
export function CalendarWorkspace({
  view,
  date,
  days,
  bookings,
  blocks,
  staff,
  services,
  nowISO,
}: {
  view: CalendarViewMode;
  date: string;
  days: string[];
  bookings: CalendarBooking[];
  blocks: CalendarBlock[];
  staff: StaffOption[];
  services: ServiceOption[];
  nowISO: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isNavigating, startNavigation] = useTransition();
  const [isMutating, startMutation] = useTransition();

  const [filters, setFilters] = useState<CalendarFilterState>(EMPTY_FILTERS);
  const [openBookingId, setOpenBookingId] = useState<string | null>(null);
  const [drawerSection, setDrawerSection] = useState<DrawerSection>("details");
  const [newEntryKind, setNewEntryKind] = useState<NewEntryKind | null>(null);
  const [pendingBookingId, setPendingBookingId] = useState<string | null>(null);

  const visible = useMemo(() => bookings.filter((b) => matchesFilters(b, filters)), [bookings, filters]);
  const visibleBlocks = useMemo(
    () => blocks.filter((t) => filters.staffId === "all" || !t.staffId || t.staffId === filters.staffId),
    [blocks, filters.staffId]
  );

  const summary = useMemo(
    () => summarize(visible, nowISO, staff.length, days.length),
    [visible, nowISO, staff.length, days.length]
  );

  const openBooking = visible.find((b) => b.id === openBookingId) ?? bookings.find((b) => b.id === openBookingId) ?? null;

  function navigate(next: { view?: CalendarViewMode; date?: string }) {
    const params = new URLSearchParams();
    params.set("view", next.view ?? view);
    params.set("date", next.date ?? date);
    startNavigation(() => router.push(`${pathname}?${params.toString()}`, { scroll: false }));
  }

  function handleAction(bookingId: string, action: BookingAction) {
    setPendingBookingId(bookingId);
    startMutation(async () => {
      await updateBookingStatus(bookingId, action);
      setPendingBookingId(null);
      if (action === "cancel") setOpenBookingId(null);
    });
  }

  function openDrawer(bookingId: string, section: DrawerSection = "details") {
    setDrawerSection(section);
    setOpenBookingId(bookingId);
  }

  const dailyCapacity = Math.max(1, staff.length) * 8;

  return (
    <div className="flex flex-col gap-6">
      <CalendarToolbar
        view={view}
        date={date}
        isToday={date === todayISODate()}
        pending={isNavigating}
        onStep={(direction) => navigate({ date: shiftByView(view, date, direction) })}
        onToday={() => navigate({ date: todayISODate() })}
        onViewChange={(nextView) => navigate({ view: nextView })}
        onNewEntry={setNewEntryKind}
      />

      <CalendarSummary
        data={summary}
        activeStatus={filters.status}
        onFilterStatus={(status) => setFilters((f) => ({ ...f, status }))}
      />

      <CalendarFilters
        filters={filters}
        staff={staff}
        services={services}
        matchCount={visible.length}
        totalCount={bookings.length}
        onChange={setFilters}
      />

      <div className={isNavigating ? "opacity-60 transition-opacity" : "transition-opacity"}>
        {view === "day" && (
          <DayLedger
            days={days}
            bookings={visible}
            blocks={visibleBlocks}
            nowISO={nowISO}
            pendingId={pendingBookingId}
            onAction={handleAction}
            onOpenDrawer={openDrawer}
            onDeleteBlock={(blockId) => startMutation(() => deleteTimeBlock(blockId).then(() => undefined))}
          />
        )}
        {view === "week" && (
          <WeekGrid
            days={days}
            bookings={visible}
            blocks={visibleBlocks}
            onOpenDrawer={(bookingId) => openDrawer(bookingId)}
          />
        )}
        {view === "month" && (
          <MonthGrid
            days={days}
            month={date}
            bookings={visible}
            blocks={visibleBlocks}
            dailyCapacity={dailyCapacity}
            onSelectDay={(day) => navigate({ view: "day", date: day })}
          />
        )}
      </div>

      <BookingDrawer
        booking={openBooking}
        section={drawerSection}
        staff={staff}
        nowISO={nowISO}
        pending={isMutating}
        onClose={() => setOpenBookingId(null)}
        onAction={handleAction}
        onReschedule={rescheduleBooking}
        onChangeStaff={changeBookingStaff}
        onUpdateNote={updateBookingNote}
      />

      <NewEntryDialog
        kind={newEntryKind}
        defaultDate={view === "week" ? startOfWeek(date) : date}
        staff={staff}
        services={services}
        pending={isMutating}
        onClose={() => setNewEntryKind(null)}
        onCreateBooking={createManualBooking}
        onCreateBlock={createTimeBlock}
      />
    </div>
  );
}
