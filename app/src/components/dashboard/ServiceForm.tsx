"use client";
import { useState } from "react";
import { clsx } from "clsx";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const DURATION_PRESETS = [30, 45, 60, 90];

export function ServiceForm({ action }: { action: (formData: FormData) => void }) {
  const [duration, setDuration] = useState(45);
  const [price, setPrice] = useState("");

  const priceNumber = Number(price);
  const hourlyYield =
    duration > 0 && priceNumber > 0 ? ((priceNumber / duration) * 60).toFixed(2) : null;

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="svc-name" className="text-[11px] uppercase tracking-wider text-muted font-semibold">
          Service name
        </label>
        <Input id="svc-name" name="name" placeholder="e.g. Signature Haircut & Rinse" required />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="svc-desc" className="text-[11px] uppercase tracking-wider text-muted font-semibold">
          Description
        </label>
        <Input id="svc-desc" name="description" placeholder="Optional" />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between">
          <span className="text-[11px] uppercase tracking-wider text-muted font-semibold">Duration</span>
          <span className="text-[11px] text-muted">{duration} minutes</span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {DURATION_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setDuration(preset)}
              aria-pressed={duration === preset}
              className={clsx(
                "py-2 rounded text-sm font-medium transition-colors",
                duration === preset
                  ? "bg-ink text-white"
                  : "bg-surface2 text-muted hover:text-ink hover:bg-surface3"
              )}
            >
              {preset} m
            </button>
          ))}
        </div>
        <input type="hidden" name="duration_minutes" value={duration} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="svc-price" className="text-[11px] uppercase tracking-wider text-muted font-semibold">
            Standard price ($)
          </label>
          <Input
            id="svc-price"
            name="price"
            type="number"
            step="0.01"
            placeholder="95.00"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="svc-buffer" className="text-[11px] uppercase tracking-wider text-muted font-semibold">
            Buffer time (min)
          </label>
          <Input id="svc-buffer" name="buffer_minutes" type="number" placeholder="15" defaultValue={15} />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="svc-deposit" className="text-[11px] uppercase tracking-wider text-muted font-semibold">
          Deposit requirement ($)
        </label>
        <Input id="svc-deposit" name="deposit" type="number" step="0.01" placeholder="0.00" />
        <p className="text-[11px] text-muted">
          Non-refundable upfront charge captured when the appointment is booked.
        </p>
      </div>

      <Button type="submit" className="mt-1 flex items-center justify-center gap-2">
        <span className="material-symbols-outlined text-[18px]">add</span>
        Add service
      </Button>

      <div className="flex items-center justify-between border-t border-border pt-4">
        <span className="text-[11px] uppercase tracking-wider text-muted font-semibold">Estimated hourly yield</span>
        <span className="text-sm font-semibold text-ink">{hourlyYield ? `$${hourlyYield} / hr` : "—"}</span>
      </div>
    </form>
  );
}
