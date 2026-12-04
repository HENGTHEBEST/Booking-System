import { clsx } from "clsx";

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={clsx(
        "w-full rounded border border-border bg-white px-3 py-2 text-sm outline-none focus:border-ink",
        className
      )}
      {...props}
    />
  );
}
