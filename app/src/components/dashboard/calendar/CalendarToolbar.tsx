"use client";
import { clsx } from "clsx";
import { VIEW_MODES, formatRangeHeading, type CalendarViewMode } from "@/lib/calendar";
import { Menu } from "./Menu";
import type { NewEntryKind } from "./NewEntryDialog";

const VIEW_LABEL: Record<CalendarViewMode, string> = {
  day: "Day",
  week: "Week",
  month: "Month",
};

/** Date navigation, the Day/Week/Month switch, and the + New menu. */
export function CalendarToolbar({
  view,
  date,
  isToday,
  pending,
  onStep,
  onToday,
  onViewChange,
  onNewEntry,
}: {
  view: CalendarViewMode;
  date: string;
  isToday: boolean;
  pending: boolean;
  onStep: (direction: 1 | -1) => void;
  onToday: () => void;
  onViewChange: (view: CalendarViewMode) => void;
  onNewEntry: (kind: NewEntryKind) => void;
}) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex items-center rounded border border-border bg-surface">
          <button
            type="button"
            aria-label={`Previous ${view}`}
            onClick={() => onStep(-1)}
            className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:bg-surface2 hover:text-ink"
          >
            <span className="material-symbols-outlined text-[18px]">chevron_left</span>
          </button>
          <button
            type="button"
            onClick={onToday}
            disabled={isToday}
            className={clsx(
              "h-9 border-x border-border px-4 text-xs font-semibold uppercase tracking-wider transition-colors",
              isToday ? "text-border-strong" : "text-ink hover:bg-surface2"
            )}
          >
            Today
          </button>
          <button
            type="button"
            aria-label={`Next ${view}`}
            onClick={() => onStep(1)}
            className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:bg-surface2 hover:text-ink"
          >
            <span className="material-symbols-outlined text-[18px]">chevron_right</span>
          </button>
        </div>
        <h2
          className={clsx(
            "font-display text-lg font-semibold text-ink transition-opacity",
            pending && "opacity-50"
          )}
        >
          {formatRangeHeading(view, date)}
        </h2>
      </div>

      <div className="flex items-center gap-3">
        <div
          role="tablist"
          aria-label="Calendar view"
          className="flex items-center rounded border border-border bg-surface p-0.5"
        >
          {VIEW_MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              role="tab"
              aria-selected={view === mode}
              onClick={() => onViewChange(mode)}
              className={clsx(
                "rounded px-3 py-1.5 text-xs font-semibold transition-colors",
                view === mode ? "bg-ink text-white" : "text-muted hover:text-ink"
              )}
            >
              {VIEW_LABEL[mode]}
            </button>
          ))}
        </div>

        <Menu
          ariaLabel="Add to the calendar"
          align="right"
          triggerClassName="h-9 border-ink bg-ink text-white hover:bg-black"
          trigger={
            <span className="flex items-center gap-1.5 px-3 text-xs font-semibold">
              <span className="material-symbols-outlined text-[16px]">add</span>
              New
            </span>
          }
          items={[
            { key: "booking", label: "New booking", icon: "event", onSelect: () => onNewEntry("booking") },
            { key: "block", label: "Block time", icon: "block", onSelect: () => onNewEntry("block") },
            { key: "break", label: "Staff break", icon: "coffee", onSelect: () => onNewEntry("break") },
            { key: "time_off", label: "Time off", icon: "beach_access", onSelect: () => onNewEntry("time_off") },
          ]}
        />
      </div>
    </div>
  );
}
