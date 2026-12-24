"use client";

import { ChevronLeftStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { IconButton } from "./icon-button";

const LABELS = {
  versions: "Versions",
  previous: "Previous version",
  next: "Next version",
  /** The visible place. */
  place: (index: number, count: number) => `${index} of ${count}`,
  /** What screen readers hear after a change. */
  announce: (index: number, count: number) => `Version ${index} of ${count}`,
};

export type BranchSwitcherProps = Omit<ComponentProps<"div">, "children"> & {
  /** The version on screen, from 0. */
  index: number;
  /** How many versions there are. Renders nothing below 2. */
  count: number;
  onIndexChange?: (index: number) => void;
  labels?: Partial<typeof LABELS>;
};

/** Figma `Web / Branch Switcher`: previous, "2 of 3", next. A button at the end turns off but keeps the focus. */
export function BranchSwitcher({ index, count, onIndexChange, labels, className, ...props }: BranchSwitcherProps) {
  if (count < 2) return null;
  const l = { ...LABELS, ...labels };
  const step = (by: -1 | 1) => {
    const next = index + by;
    const off = next < 0 || next >= count;
    return {
      "aria-label": by < 0 ? l.previous : l.next,
      "aria-disabled": off || undefined,
      onClick: () => {
        if (!off) onIndexChange?.(next);
      },
    };
  };
  return (
    <div
      data-slot="branch-switcher"
      role="group"
      aria-label={l.versions}
      className={cn("inline-flex w-fit items-center gap-0.5", className)}
      {...props}
    >
      <IconButton size="sm" {...step(-1)}>
        <ChevronLeftStrokeIcon />
      </IconButton>
      <span aria-hidden="true" className="text-caption text-fg-muted tabular-nums">
        {l.place(index + 1, count)}
      </span>
      <span role="status" className="sr-only">
        {l.announce(index + 1, count)}
      </span>
      <IconButton size="sm" {...step(1)}>
        <ChevronRightStrokeIcon />
      </IconButton>
    </div>
  );
}
