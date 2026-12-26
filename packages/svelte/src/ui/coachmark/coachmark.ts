import { Popover as PopoverPrimitive } from "bits-ui";
import type { RenderNode } from "@/lib/node";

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
  description: RenderNode;
  side?: PopoverPrimitive.ContentProps["side"];
};

export type CoachmarkProps = {
  steps: readonly CoachmarkStep[];
  open: boolean;
  /** Called with `false` when people finish the tour or leave it. */
  onOpenChange?: (open: boolean) => void;
  /** The step to show, from 0. */
  step?: number;
  onStepChange?: (step: number) => void;
  /** Called only when people reach the end. */
  onComplete?: () => void;
  labels?: Partial<typeof LABELS>;
  class?: string;
};

export type Box = { top: number; left: number; width: number; height: number };

/** The space between the element and the edge of its light, in pixels. */
export const GAP = 6;
