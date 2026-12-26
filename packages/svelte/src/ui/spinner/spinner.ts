import type { SVGAttributes } from "svelte/elements";

export const SIZES = { 16: "size-4", 20: "size-5", 24: "size-6", 32: "size-8" } as const;

export type SpinnerProps = Omit<SVGAttributes<SVGSVGElement>, "children"> & {
  size?: keyof typeof SIZES;
  /** What is loading, for screen readers (role="status"). Omit only when nearby text already says it. */
  label?: string;
};
