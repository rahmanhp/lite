import type { HTMLCanvasAttributes } from "svelte/elements";

export type ParticlesProps = Omit<HTMLCanvasAttributes, "ref" | "children"> & {
  /** How many. Fewer is calmer. */
  quantity?: number;
  /** 1 is a slow drift. */
  speed?: number;
  /** The biggest one, in px. */
  size?: number;
  /** They make way for the mouse. */
  interactive?: boolean;
};
