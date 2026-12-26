import type { ButtonProps } from "../button";

export type MagneticButtonProps = Omit<ButtonProps, "ref"> & {
  /** How near the mouse has to be, in px from the edge. */
  reach?: number;
  /** How much of the way it follows, from 0 to 1. */
  strength?: number;
};
