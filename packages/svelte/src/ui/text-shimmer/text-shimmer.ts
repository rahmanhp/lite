import type { HTMLAttributes } from "svelte/elements";
import type { TextTag } from "../effect-utils";

export type TextShimmerProps = Omit<HTMLAttributes<HTMLSpanElement>, "ref"> & {
  as?: Exclude<TextTag, "div">;
  /** Seconds for one pass of the light. */
  duration?: number;
};
