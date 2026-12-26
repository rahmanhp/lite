import type { HTMLAttributes } from "svelte/elements";
import type { StatusTone } from "../chart-utils";

export type SparklineProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  data: number[];
  type?: "line" | "area" | "bar";
  /** `success` or `danger` only when the trend itself is good or bad. */
  tone?: "primary" | "muted" | StatusTone;
  /** Says the trend in words, such as "Visitors, up 12% in 7 days". Leave it out when the text beside it says so. */
  "aria-label"?: string;
};
