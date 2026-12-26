import type { HTMLAttributes } from "svelte/elements";
import type { Fade } from "../fade-mask";

export type DotPatternProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** From one dot to the next, in px. */
  gap?: number;
  /** How wide a dot is, in px. */
  size?: number;
  fade?: Fade;
  /** A band of light that passes over the dots. */
  shine?: boolean;
};

export const dots = (color: string, size: number) => `radial-gradient(circle, ${color} ${size / 2}px, transparent ${size / 2 + 0.5}px)`;
