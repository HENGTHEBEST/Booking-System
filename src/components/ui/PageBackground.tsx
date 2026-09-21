export type BackgroundPattern = 1 | 2 | 3 | 4;

/**
 * Fixed decorative watermark art (from the Stitch design exports) pinned to the
 * left/right edges of the viewport, behind page content. Each numbered variant
 * uses a different motif so pages don't all look identical.
 */
export function PageBackground({
  pattern,
  side = "both",
  opacity = 0.4,
}: {
  pattern: BackgroundPattern;
  side?: "both" | "left" | "right";
  opacity?: number;
}) {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
      {side !== "right" && (
        <div
          className="absolute left-0 top-0 h-full w-[260px] sm:w-[356px] bg-no-repeat bg-cover mix-blend-multiply"
          style={{ backgroundImage: `url(/images/patterns/pattern-${pattern}-left.jpg)`, backgroundPosition: "left top", opacity }}
        />
      )}
      {side !== "left" && (
        <div
          className="absolute right-0 top-0 h-full w-[260px] sm:w-[356px] bg-no-repeat bg-cover mix-blend-multiply"
          style={{ backgroundImage: `url(/images/patterns/pattern-${pattern}-right.jpg)`, backgroundPosition: "right top", opacity }}
        />
      )}
    </div>
  );
}
