import type { Content } from "@/lib/content";

export type SwipeRowAction = {
  label: string;
  icon: Content;
  tone?: "neutral" | "primary" | "success" | "warning" | "danger";
  /** From Preact only. An `.astro` page listens for `liteds:select`. */
  onSelect?: () => void;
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
