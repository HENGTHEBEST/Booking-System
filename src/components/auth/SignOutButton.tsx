import { signOutAction } from "@/lib/auth-actions";

export function SignOutButton({ className }: { className?: string }) {
  return (
    <form action={signOutAction}>
      <button
        type="submit"
        className={className ?? "text-sm text-muted hover:text-ink transition-colors"}
      >
        Sign out
      </button>
    </form>
  );
}
