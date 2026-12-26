import type { Slider as SliderPrimitive } from "bits-ui";

export type SliderProps = Omit<SliderPrimitive.RootProps, "type" | "value" | "onValueChange" | "onValueCommit" | "children" | "child"> & {
  /** Accessible names of the thumbs, in order (one for Single, two for Range). */
  thumbLabels: string[];
  /** One number, or two for a range. */
  value?: number[];
  defaultValue?: number[];
  onValueChange?: (value: number[]) => void;
  /** Runs when a thumb is let go. */
  onValueCommit?: (value: number[]) => void;
};
