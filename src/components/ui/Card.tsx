import { clsx } from "clsx";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx("rounded-md border border-border bg-surface p-6", className)}
      {...props}
    />
  );
}
