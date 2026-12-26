import { Progress as ProgressPrimitive } from "bits-ui";
import type { RenderNode } from "@/lib/node";

export type ProgressProps = Omit<ProgressPrimitive.RootProps, "max"> & {
  /** 0 to 100. */
  value: number;
  /** Visible label above the bar, with the percentage. Without it, pass `aria-label`. */
  label?: RenderNode;
};
