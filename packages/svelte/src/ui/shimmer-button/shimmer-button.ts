import type { ButtonProps } from "../button";

export type ShimmerButtonProps = Omit<ButtonProps, "asChild"> & {
  /** Seconds from one pass of the light to the next. */
  duration?: number;
};
