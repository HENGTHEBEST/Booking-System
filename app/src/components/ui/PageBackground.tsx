import { clsx } from "clsx";

export type BackgroundPattern = 1 | 2 | 3 | 4;

/**
 * Wraps a block of page content in the warm parchment tone sampled from the
 * Stitch background-pattern exports, with the matching decorative artwork
 * tiled down the left/right edges and feathered into the base color so it
 * reads as one continuous surface instead of a cropped strip on white.
 */
export function SectionBackground({
  pattern,
  tint = true,
  opacity = 0.55,
  width = 340,
  className,
  children,
}: {
  pattern: BackgroundPattern;
  tint?: boolean;
  opacity?: number;
  width?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={clsx("relative overflow-hidden", className)}
      style={tint ? { backgroundColor: "#F1E8D9" } : undefined}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute left-0 top-0 h-full mix-blend-multiply"
          style={{
            width,
            opacity,
            backgroundImage: `url(/images/patterns/pattern-${pattern}-left.jpg)`,
            backgroundPosition: "left top",
            backgroundRepeat: "repeat-y",
            backgroundSize: `${width}px auto`,
            WebkitMaskImage: "linear-gradient(to right, black 55%, transparent 100%)",
            maskImage: "linear-gradient(to right, black 55%, transparent 100%)",
          }}
        />
        <div
          className="absolute right-0 top-0 h-full mix-blend-multiply"
          style={{
            width,
            opacity,
            backgroundImage: `url(/images/patterns/pattern-${pattern}-right.jpg)`,
            backgroundPosition: "right top",
            backgroundRepeat: "repeat-y",
            backgroundSize: `${width}px auto`,
            WebkitMaskImage: "linear-gradient(to left, black 55%, transparent 100%)",
            maskImage: "linear-gradient(to left, black 55%, transparent 100%)",
          }}
        />
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}
