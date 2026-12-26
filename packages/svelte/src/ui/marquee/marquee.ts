import type { HTMLAttributes } from "svelte/elements";

export const LABELS = { pause: "Pause the moving row", play: "Play the moving row" };

export type MarqueeProps = HTMLAttributes<HTMLDivElement> & {
  /** Seconds for one round. */
  duration?: number;
  /** Space between the items, as a CSS length. */
  gap?: string;
  /** Runs to the right, or down. */
  reverse?: boolean;
  /** Runs upwards instead of sideways. Give it a height. */
  vertical?: boolean;
  /** Fades the two ends out. */
  fade?: boolean;
  pauseOnHover?: boolean;
  labels?: Partial<typeof LABELS>;
};
