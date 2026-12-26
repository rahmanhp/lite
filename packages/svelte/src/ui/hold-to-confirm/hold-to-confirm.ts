import type { Snippet } from "svelte";
import type { HTMLButtonAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export const LABELS = {
  /** After a press that was too short. */
  hint: "Keep holding",
  /** After a press from a screen reader or voice control, which can't hold. */
  again: "Press again to confirm",
  done: "Done",
};

export type HoldToConfirmProps = Omit<HTMLButtonAttributes, "onclick" | "children"> & {
  /** What happens, such as "Hold to delete". */
  children: Snippet;
  icon?: RenderNode;
  onConfirm: () => void;
  /** How long to hold, in milliseconds. */
  duration?: number;
  tone?: "danger" | "primary";
  size?: "sm" | "md" | "lg";
  labels?: Partial<typeof LABELS>;
};

export const SIZES = {
  sm: "h-8 px-3 text-small [&_svg]:size-4",
  md: "h-9 px-4 text-small [&_svg]:size-4",
  lg: "h-11 px-5 text-body [&_svg]:size-5",
};

export const TONES = {
  danger: ["bg-danger-subtle text-danger", "bg-danger-solid text-primary-fg"],
  primary: ["bg-primary-subtle text-link", "bg-primary text-primary-fg"],
};

/** How long a hint or "Done" stays, in milliseconds. */
export const STAY = 2000;
