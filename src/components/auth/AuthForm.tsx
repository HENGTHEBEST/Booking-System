"use client";
import { useFormState, useFormStatus } from "react-dom";
import { Button } from "@/components/ui/Button";

export type AuthActionState = { error: string } | null;

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="mt-2">
      {pending ? "Please wait…" : label}
    </Button>
  );
}

export function AuthForm({
  action,
  submitLabel,
  children,
}: {
  action: (prevState: AuthActionState, formData: FormData) => Promise<AuthActionState>;
  submitLabel: string;
  children: React.ReactNode;
}) {
  const [state, formAction] = useFormState(action, null);
  return (
    <form action={formAction} className="flex flex-col gap-3.5">
      {children}
      {state?.error && <p className="text-sm text-danger">{state.error}</p>}
      <SubmitButton label={submitLabel} />
    </form>
  );
}
