import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";

export const TONES = {
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  info: "text-link",
  neutral: "text-fg-muted",
};

export const SIZES = {
  sm: ["gap-1.5 text-caption", "size-1.5"],
  md: ["gap-2 text-small", "size-2"],
  lg: ["gap-2.5 text-body", "size-2.5"],
};

export type StatusIndicatorProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: keyof typeof TONES;
  /** The state in words, such as "Online". Screen readers always hear it. */
  children: Snippet;
  /** Shows the dot alone, on an Avatar or in a tight table. */
  hideLabel?: boolean;
  /** Waves around the dot, for something that happens right now. */
  pulse?: boolean;
  size?: keyof typeof SIZES;
};
