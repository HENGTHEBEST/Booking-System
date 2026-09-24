"use client";
import { clsx } from "clsx";
import { EMPTY_FILTERS, type CalendarFilterState, type ServiceOption, type StaffOption } from "./types";

const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "all", label: "All, incl. cancelled" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "no_show", label: "No-show" },
  { value: "cancelled", label: "Cancelled" },
  { value: "unpaid", label: "Unpaid" },
];

const selectClass =
  "rounded border border-border bg-surface px-2.5 py-1.5 text-xs text-ink transition-colors hover:bg-surface2";

/** Lightweight filter bar. Filtering is client-side so it stays instant for a
 *  business with a full day already loaded. */
export function CalendarFilters({
  filters,
  staff,
  services,
  matchCount,
  totalCount,
  onChange,
}: {
  filters: CalendarFilterState;
  staff: StaffOption[];
  services: ServiceOption[];
  matchCount: number;
  totalCount: number;
  onChange: (filters: CalendarFilterState) => void;
}) {
  const active =
    filters.staffId !== "all" ||
    filters.serviceId !== "all" ||
    filters.status !== EMPTY_FILTERS.status ||
    filters.query !== "";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label="Filter by staff"
        value={filters.staffId}
        onChange={(e) => onChange({ ...filters, staffId: e.target.value })}
        className={clsx(selectClass, filters.staffId !== "all" && "border-ink font-semibold")}
      >
        <option value="all">All staff</option>
        {staff.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by service"
        value={filters.serviceId}
        onChange={(e) => onChange({ ...filters, serviceId: e.target.value })}
        className={clsx(selectClass, filters.serviceId !== "all" && "border-ink font-semibold")}
      >
        <option value="all">All services</option>
        {services.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by status"
        value={filters.status}
        onChange={(e) => onChange({ ...filters, status: e.target.value })}
        className={clsx(selectClass, filters.status !== EMPTY_FILTERS.status && "border-ink font-semibold")}
      >
        {STATUS_OPTIONS.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>

      <div className="relative">
        <span className="material-symbols-outlined pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[16px] text-muted">
          search
        </span>
        <input
          type="search"
          value={filters.query}
          placeholder="Search bookings"
          aria-label="Search bookings"
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
          className="w-[190px] rounded border border-border bg-surface py-1.5 pl-8 pr-2.5 text-xs text-ink placeholder:text-placeholder"
        />
      </div>

      {active && (
        <>
          <span className="text-[11px] text-muted">
            {matchCount} of {totalCount}
          </span>
          <button
            type="button"
            onClick={() => onChange(EMPTY_FILTERS)}
            className="text-[11px] font-semibold uppercase tracking-wider text-muted underline-offset-2 hover:text-ink hover:underline"
          >
            Clear
          </button>
        </>
      )}
    </div>
  );
}
