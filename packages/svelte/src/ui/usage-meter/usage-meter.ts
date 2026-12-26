import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export const LABELS = {
  of: "{used} of {limit}",
  left: "{left} left",
  full: "Limit reached",
  over: "{over} over the limit",
};

/** One part of the bar. */
export type UsagePart = { label: string; value: number };

export type UsageMeterProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** What is counted, such as "Storage". */
  label: string;
  used: number;
  limit: number;
  /** Writes a number the way people read it: `(n) => `${n} GB``. */
  format?: (value: number) => string;
  /** What the use is made of. The bar shows the parts, with a legend under it. */
  parts?: readonly UsagePart[];
  /** From here on, a share of the limit from 0 to 1, the bar turns to the warning color. */
  warnAt?: number;
  /** A line at the bottom, such as when the count starts again. */
  note?: RenderNode;
  /** A small button or link next to the note, such as "Upgrade". */
  action?: RenderNode;
  labels?: Partial<typeof LABELS>;
};

export const PARTS = ["bg-primary", "bg-info", "bg-success", "bg-warning", "bg-fg-muted"];
