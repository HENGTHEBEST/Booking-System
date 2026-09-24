"use client";
import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { Business } from "@/lib/types/database";
import type { SettingsActionState } from "@/app/dashboard/settings/actions";

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Saving…" : "Save changes"}
    </Button>
  );
}

export function BusinessProfileForm({
  business,
  action,
}: {
  business: Business;
  action: (state: SettingsActionState, formData: FormData) => Promise<SettingsActionState>;
}) {
  const [state, formAction] = useFormState(action, null);
  const [coverPreview, setCoverPreview] = useState(business.cover_image_url ?? "");

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] uppercase tracking-wider text-muted font-semibold">
          Shop cover photo
        </label>
        <p className="text-xs text-muted">
          Shown at the top of your public shop page in the customer marketplace.
        </p>
        <div className="relative h-40 w-full overflow-hidden rounded-md bg-surface2 border border-border mt-1">
          {coverPreview ? (
            // eslint-disable-next-line @next/next/no-img-element -- arbitrary owner-provided URL, previewed live
            <img src={coverPreview} alt="Cover preview" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-muted">
              No cover photo set
            </div>
          )}
        </div>
        <Input
          name="cover_image_url"
          defaultValue={business.cover_image_url ?? ""}
          placeholder="https://…"
          onChange={(e) => setCoverPreview(e.target.value)}
          className="mt-1"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] uppercase tracking-wider text-muted font-semibold">Logo URL</label>
        <p className="text-xs text-muted">A small square mark used for your shop&apos;s icon.</p>
        <Input name="logo_url" defaultValue={business.logo_url ?? ""} placeholder="https://…" />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] uppercase tracking-wider text-muted font-semibold">Business name</label>
        <Input name="name" defaultValue={business.name} required />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] uppercase tracking-wider text-muted font-semibold">
          Cancellation policy
        </label>
        <p className="text-xs text-muted">Shown to customers before they confirm a booking.</p>
        <textarea
          name="cancellation_policy"
          defaultValue={business.cancellation_policy ?? ""}
          rows={3}
          className="w-full rounded border border-border bg-white px-3 py-2 text-sm outline-none focus:border-ink"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] uppercase tracking-wider text-muted font-semibold">
          Booking policy
        </label>
        <p className="text-xs text-muted">Any additional notes shown alongside your services.</p>
        <textarea
          name="booking_policy"
          defaultValue={business.booking_policy ?? ""}
          rows={3}
          className="w-full rounded border border-border bg-white px-3 py-2 text-sm outline-none focus:border-ink"
        />
      </div>

      {state && "error" in state && (
        <p className="text-sm text-danger" role="alert">
          {state.error}
        </p>
      )}
      {state && "success" in state && (
        <p className="text-sm text-ink font-medium" role="status">
          Saved. Your shop page has been updated.
        </p>
      )}

      <div>
        <SaveButton />
      </div>
    </form>
  );
}
