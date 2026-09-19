import { clsx } from "clsx";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx("rounded border border-border bg-white p-4", className)}
      {...props}
    />
  );
}
