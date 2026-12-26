import type { SVGAttributes } from "svelte/elements";

/** `bind:this` gives the element once the page is there. */
export type Place = HTMLElement | null | undefined;

export type AnimatedBeamProps = Omit<SVGAttributes<SVGSVGElement>, "from" | "to" | "children"> & {
  /** The box around both ends. It needs `relative`. */
  container: Place;
  from: Place;
  to: Place;
  /** How far the line bends, in px. Negative bends it down. */
  curve?: number;
  /** Seconds for one trip of the light. */
  duration?: number;
  /** Seconds before the first trip. */
  delay?: number;
  /** The light goes from `to` back to `from`. */
  reverse?: boolean;
};
