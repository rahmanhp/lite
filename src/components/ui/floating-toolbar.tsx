"use client";

import { Toolbar as ToolbarPrimitive } from "radix-ui";
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const LABELS = { toolbar: "Text tools" };

export type FloatingToolbarProps = ComponentProps<"div"> & {
  /** The buttons: FloatingToolbarButton and FloatingToolbarSeparator. */
  toolbar: ReactNode;
  /** The selected text, and "" when nothing is selected. */
  onSelectionChange?: (text: string) => void;
  labels?: Partial<typeof LABELS>;
};

/** Room for the bar above the selection, in pixels. */
const BAR = 48;

/**
 * Tools that come up over the text people select in `children`. The bar stays inside the text's own width and goes under
 * the selection when there is no room above. Alt + F10 moves to it from the keyboard, Escape puts it away.
 */
export function FloatingToolbar({ toolbar, onSelectionChange, labels, className, children, onKeyDown, ...props }: FloatingToolbarProps) {
  const l = { ...LABELS, ...labels };
  const root = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<{ x: number; y: number; below: boolean } | null>(null);
  const report = useRef(onSelectionChange);
  useEffect(() => {
    report.current = onSelectionChange;
  });

  useEffect(() => {
    let last = "";
    const update = () => {
      const selection = document.getSelection();
      const text = selection?.toString() ?? "";
      const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
      const inside = Boolean(range && text.trim() && content.current?.contains(range.commonAncestorContainer));
      if (inside !== (last !== "") || (inside && text !== last)) report.current?.(inside ? text : "");
      last = inside ? text : "";
      if (!inside || !range || !root.current) return setPlace(null);
      const box = range.getBoundingClientRect();
      const home = root.current.getBoundingClientRect();
      const below = box.top < BAR + 8;
      setPlace({ x: box.left + box.width / 2 - home.left, y: (below ? box.bottom : box.top) - home.top, below });
    };
    document.addEventListener("selectionchange", update);
    window.addEventListener("resize", update);
    return () => {
      document.removeEventListener("selectionchange", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // Keeps the bar between the two edges of the text.
  useEffect(() => {
    if (!place || !bar.current || !root.current) return;
    const half = bar.current.offsetWidth / 2;
    const width = root.current.offsetWidth;
    bar.current.style.left = `${Math.max(half, Math.min(width - half, place.x))}px`;
  }, [place]);

  return (
    <div
      ref={root}
      data-slot="floating-toolbar"
      className={cn("relative", className)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!place) return;
        if (event.key === "Escape") setPlace(null);
        if (event.altKey && event.key === "F10") {
          event.preventDefault();
          bar.current?.querySelector<HTMLElement>("button")?.focus();
        }
      }}
      {...props}
    >
      <div ref={content}>{children}</div>
      {place && (
        <ToolbarPrimitive.Root
          ref={bar}
          aria-label={l.toolbar}
          // Pressing a button must not take the selection away from the text.
          onMouseDown={(event) => event.preventDefault()}
          style={{ left: place.x, top: place.y }}
          className={cn("absolute z-20 w-max max-w-full -translate-x-1/2", place.below ? "mt-2" : "-mt-2 -translate-y-full")}
        >
          <div className="flex animate-pop-in items-center gap-0.5 overflow-x-auto rounded-lg border border-line bg-bg p-1 text-fg shadow-md">
            {toolbar}
          </div>
        </ToolbarPrimitive.Root>
      )}
    </div>
  );
}

export type FloatingToolbarButtonProps = ComponentProps<typeof ToolbarPrimitive.Button> & {
  /** For a tool that is on or off, such as Bold. */
  pressed?: boolean;
};

/** A tool: an icon with an `aria-label`, or an icon with a short text. */
export function FloatingToolbarButton({ pressed, className, ...props }: FloatingToolbarButtonProps) {
  return (
    <ToolbarPrimitive.Button
      data-slot="floating-toolbar-button"
      aria-pressed={pressed}
      className={cn(
        "inline-flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 text-small font-medium whitespace-nowrap transition-colors hover:bg-muted focus-visible:-outline-offset-2 disabled:pointer-events-none disabled:opacity-50 aria-pressed:bg-primary-subtle aria-pressed:text-link [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

export function FloatingToolbarSeparator({ className, ...props }: ComponentProps<typeof ToolbarPrimitive.Separator>) {
  return <ToolbarPrimitive.Separator className={cn("mx-1 h-5 w-px shrink-0 bg-line", className)} {...props} />;
}
