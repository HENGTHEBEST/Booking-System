"use client";
import { clsx } from "clsx";
import { Card } from "@/components/ui/Card";
import { StaggerGroup, StaggerItem } from "@/components/motion/StaggerGroup";
import { formatPeakRange, type CalendarSummaryData } from "./summary";

function money(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

/** A summary card that narrows the schedule below when clicked. */
function FilterCard({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  const body = (
    <Card
      className={clsx(
        "h-full text-left transition-colors",
        onClick && "hover:border-border-strong",
        active && "border-ink"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</div>
        {active && (
          <span className="rounded bg-ink px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">
            Filtering
          </span>
        )}
      </div>
      {children}
    </Card>
  );

  if (!onClick) return body;
  return (
    <button type="button" onClick={onClick} className="h-full w-full text-left">
      {body}
    </button>
  );
}

/**
 * The operational read on the range in view. Each card is a shortcut into the
 * filter bar, so a number is also a way to see the bookings behind it.
 */
export function CalendarSummary({
  data,
  activeStatus,
  onFilterStatus,
}: {
  data: CalendarSummaryData;
  activeStatus: string;
  onFilterStatus: (status: string) => void;
}) {
  const capacityPct = Math.min(100, Math.round((data.total / data.capacity) * 100));
  const maxRhythm = Math.max(1, ...data.rhythm.map((r) => r.count));

  return (
    <StaggerGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StaggerItem>
        <FilterCard label="Bookings" active={false} onClick={() => onFilterStatus("active")}>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-semibold text-ink">{data.total}</span>
            <span className="text-sm text-muted">booking{data.total === 1 ? "" : "s"}</span>
          </div>
          <div className="mt-1.5 text-[11px] text-muted">
            {data.upcoming} upcoming · {data.completed} completed
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface2">
            <div className="h-full rounded-full bg-ink transition-all" style={{ width: `${capacityPct}%` }} />
          </div>
          <div className="mt-1.5 text-[11px] text-muted">{capacityPct}% of capacity</div>
        </FilterCard>
      </StaggerItem>

      <StaggerItem>
        <FilterCard label="Revenue" active={activeStatus === "unpaid"} onClick={() => onFilterStatus("unpaid")}>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-semibold text-ink">{money(data.projectedCents)}</span>
            <span className="text-sm text-muted">projected</span>
          </div>
          <div className="mt-1.5 text-[11px] text-muted">
            {money(data.collectedCents)} collected ·{" "}
            <span className={clsx(data.outstandingCents > 0 && "font-medium text-ink")}>
              {money(data.outstandingCents)} unpaid
            </span>
          </div>
        </FilterCard>
      </StaggerItem>

      <StaggerItem>
        <FilterCard
          label="Needs attention"
          active={activeStatus === "pending"}
          onClick={() => onFilterStatus("pending")}
        >
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-semibold text-ink">{data.pending}</span>
            <span className="text-sm text-muted">to review</span>
          </div>
          <div className="mt-1.5 text-[11px]">
            {data.pending > 0 ? (
              <span className="flex items-center gap-1 font-medium text-danger">
                <span className="material-symbols-outlined text-[14px]">schedule</span>
                Pending confirmation
              </span>
            ) : (
              <span className="text-muted">All caught up</span>
            )}
          </div>
        </FilterCard>
      </StaggerItem>

      <StaggerItem>
        <FilterCard label="Rhythm" active={false}>
          <div className="mt-1 font-display text-3xl font-semibold text-ink">
            {data.peak ? `Peak ${formatPeakRange(data.peak)}` : "Quiet"}
          </div>
          <div className="mt-3 flex h-10 items-end gap-1.5">
            {data.rhythm.map((r) => (
              <div key={r.hour} className="flex h-full flex-1 items-end overflow-hidden rounded-sm bg-surface2">
                <div
                  className="w-full rounded-sm bg-ink transition-all"
                  style={{ height: `${(r.count / maxRhythm) * 100}%`, minHeight: r.count > 0 ? "4px" : 0 }}
                />
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] text-muted">
            <span>{data.rhythm[0].hour}:00</span>
            <span>{data.rhythm[data.rhythm.length - 1].hour + 2}:00</span>
          </div>
        </FilterCard>
      </StaggerItem>
    </StaggerGroup>
  );
}
