import type { VNodeChild } from "vue";

export const LABELS = {
  back: "Back",
  next: "Next",
  done: "Done",
  skip: "Skip the tour",
  progress: "{step} of {total}",
};

export type CoachmarkStep = {
  /** The element to point at: a CSS selector such as "#new-project". */
  target: string;
  title: string;
  description: VNodeChild;
  side?: "bottom" | "left" | "right" | "top" | undefined;
};

export type Box = { top: number; left: number; width: number; height: number };

/** The space between the element and the edge of its light, in pixels. */
export const GAP = 6;
