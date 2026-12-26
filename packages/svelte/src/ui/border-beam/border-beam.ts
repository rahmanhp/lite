import type { HTMLAttributes } from "svelte/elements";

export type BorderBeamProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** Seconds for one round. */
  duration?: number;
  /** How thick the light is, in px. */
  width?: number;
  /** How much of the border it covers, from 0 to 1. */
  length?: number;
  /** Seconds it is ahead, for a second beam in the same box. */
  offset?: number;
  reverse?: boolean;
};
