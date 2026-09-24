import { clsx } from "clsx";

type Variant = "primary" | "secondary" | "ghost";

export function Button({
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={clsx(
        "rounded px-4 py-2 text-sm font-medium transition-all active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none",
        variant === "primary" && "bg-ink text-white hover:bg-black",
        variant === "secondary" && "border border-border bg-transparent text-ink hover:bg-surface",
        variant === "ghost" && "text-ink hover:bg-surface",
        className
      )}
      {...props}
    />
  );
}
