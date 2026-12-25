import type { VNodeChild } from "vue";

export type SwipeRowAction = {
  label: string;
  icon: VNodeChild;
  tone?: "neutral" | "primary" | "success" | "warning" | "danger";
  onSelect: () => void;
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
