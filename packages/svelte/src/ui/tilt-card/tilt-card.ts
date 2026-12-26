import type { HTMLAttributes } from "svelte/elements";

export type TiltCardProps = HTMLAttributes<HTMLDivElement> & {
  /** The steepest angle, in degrees. */
  max?: number;
  /** A soft light that moves with the angle. */
  glare?: boolean;
};
