"use client";

import { CancelStrokeIcon } from "@liteds/icons-react";
import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { fill } from "./input-utils";

const LABELS = {
  /** The name of the bar for screen readers. */
  bar: "Actions for the selection",
  selected: "{count} selected",
  clear: "Clear selection",
};

const POSITIONS = {
  fixed: "fixed bottom-6 left-1/2 z-40 -translate-x-1/2",
  absolute: "absolute bottom-4 left-1/2 z-10 -translate-x-1/2",
  static: "",
} as const;

export type ActionBarProps = Omit<ComponentProps<"div">, "children"> & {
  /** How many things are selected. The bar shows from 1 on. */
  count: number;
  /** Called by the × and by Escape in the bar. */
  onClear: () => void;
  /** At the bottom of the window, of the nearest `relative` parent, or in the flow. */
  position?: keyof typeof POSITIONS;
  /** The actions: ghost Buttons, size sm. */
  children: ReactNode;
  labels?: Partial<typeof LABELS>;
};

/**
 * What you can do with the selected rows or files. It comes up when something is selected and goes away with the
 * selection, so the page itself never moves.
 */
export function ActionBar({ count, onClear, position = "fixed", labels, className, children, onKeyDown, ...props }: ActionBarProps) {
  const l = { ...LABELS, ...labels };
  const open = count > 0;
  // While the bar goes away it keeps the last number, not "0 selected".
  const [last, setLast] = useState(count);
  if (open && count !== last) setLast(count);
  return (
    <div
      data-slot="action-bar"
      role="group"
      aria-label={l.bar}
      inert={!open}
      className={cn(
        "flex w-max max-w-[calc(100%-2rem)] items-center gap-1 rounded-lg border border-line bg-bg p-1.5 text-fg shadow-lg transition-[opacity,translate,visibility] duration-(--duration-slow) ease-spring-snappy",
        POSITIONS[position],
        !open && "invisible translate-y-4 opacity-0",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key === "Escape" && !event.defaultPrevented) onClear();
      }}
      {...props}
    >
      <span role="status" className="px-2.5 text-small font-medium whitespace-nowrap tabular-nums">
        {fill(l.selected, { count: last })}
      </span>
      <span aria-hidden="true" className="h-5 w-px shrink-0 bg-line" />
      <div className="flex min-w-0 items-center gap-0.5 overflow-x-auto">{children}</div>
      <span aria-hidden="true" className="h-5 w-px shrink-0 bg-line" />
      <button
        type="button"
        aria-label={l.clear}
        onClick={onClear}
        className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-muted hover:text-fg [&_svg]:size-4"
      >
        <CancelStrokeIcon aria-hidden="true" />
      </button>
    </div>
  );
}
