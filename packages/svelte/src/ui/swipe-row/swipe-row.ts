import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export type SwipeRowAction = {
  label: string;
  icon: RenderNode;
  tone?: "neutral" | "primary" | "success" | "warning" | "danger";
  onSelect: () => void;
};

export type SwipeRowProps = Omit<HTMLAttributes<HTMLDivElement>, "onselect"> & {
  /** Shown when the row goes to the right. */
  leading?: readonly SwipeRowAction[];
  /** Shown when the row goes to the left. The last one runs on a full swipe. */
  trailing?: readonly SwipeRowAction[];
  /** Whether a long swipe runs the outer action at once. */
  fullSwipe?: boolean;
};

export const TONES = {
  neutral: "bg-muted text-fg",
  primary: "bg-primary text-primary-fg",
  success: "bg-success-subtle text-success",
  warning: "bg-warning-subtle text-warning",
  danger: "bg-danger-solid text-primary-fg",
};

/** The width of one action, in pixels. */
export const ACTION = 76;

/** How much of the row a full swipe has to cross. */
export const FULL = 0.6;
