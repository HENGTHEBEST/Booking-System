"use client";
import { useEffect, useId, useRef, useState } from "react";
import { clsx } from "clsx";

export type MenuItem =
  | { type: "separator"; key: string }
  | {
      type?: "item";
      key: string;
      label: string;
      icon?: string;
      onSelect: () => void;
      danger?: boolean;
      disabled?: boolean;
    };

/** Small popover menu. Closes on outside click, Escape, and after a selection. */
export function Menu({
  trigger,
  items,
  align = "right",
  triggerClassName,
  ariaLabel,
}: {
  trigger: React.ReactNode;
  items: MenuItem[];
  align?: "left" | "right";
  triggerClassName?: string;
  ariaLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className={clsx(
          "inline-flex items-center justify-center rounded border border-border bg-surface text-ink transition-colors hover:bg-surface2",
          triggerClassName ?? "h-8 w-8"
        )}
      >
        {trigger}
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          className={clsx(
            "absolute z-30 mt-1 min-w-[190px] rounded-md border border-border bg-surface py-1 shadow-lg shadow-ink/5",
            align === "right" ? "right-0" : "left-0"
          )}
        >
          {items.map((item) =>
            item.type === "separator" ? (
              <div key={item.key} className="my-1 border-t border-border" />
            ) : (
              <button
                key={item.key}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(false);
                  item.onSelect();
                }}
                className={clsx(
                  "flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs transition-colors disabled:opacity-40",
                  item.danger ? "text-danger hover:bg-danger/5" : "text-ink hover:bg-surface2"
                )}
              >
                {item.icon && <span className="material-symbols-outlined text-[16px]">{item.icon}</span>}
                {item.label}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
