"use client";
import { clsx } from "clsx";

export type BookingStep = "staff" | "date" | "time" | "review";

const STEPS: { key: BookingStep; label: string }[] = [
  { key: "staff", label: "Staff" },
  { key: "date", label: "Date" },
  { key: "time", label: "Time" },
  { key: "review", label: "Review" },
];

export function BookingStepper({ current }: { current: BookingStep }) {
  const currentIndex = STEPS.findIndex((s) => s.key === current);

  return (
    <div className="flex items-center gap-3 mb-6">
      {STEPS.map((step, i) => {
        const isDone = i < currentIndex;
        const isCurrent = i === currentIndex;
        return (
          <div key={step.key} className="flex items-center gap-3 flex-1 last:flex-none">
            <div className="flex items-center gap-2.5">
              <span
                className={clsx(
                  "w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 transition-colors",
                  isDone && "bg-ink text-white",
                  isCurrent && "bg-ink text-white ring-4 ring-ink/15",
                  !isDone && !isCurrent && "bg-cream-surface text-muted border border-border/60"
                )}
              >
                {isDone ? "✓" : i + 1}
              </span>
              <span
                className={clsx(
                  "text-sm font-medium hidden sm:inline",
                  isCurrent ? "text-ink" : "text-muted"
                )}
              >
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={clsx("h-0.5 flex-1", isDone ? "bg-ink" : "bg-border/60")} />
            )}
          </div>
        );
      })}
    </div>
  );
}
