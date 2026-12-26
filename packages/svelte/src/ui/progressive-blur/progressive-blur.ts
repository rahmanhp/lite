import type { HTMLAttributes } from "svelte/elements";

export const SIDES = { top: "inset-x-0 top-0", bottom: "inset-x-0 bottom-0", left: "inset-y-0 left-0", right: "inset-y-0 right-0" };

export type ProgressiveBlurProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The edge where the blur is strongest. */
  side?: keyof typeof SIDES;
  /** How far it reaches in, as a CSS length. */
  size?: string;
  /** The strongest blur, in px. */
  strength?: number;
};

export const LAYERS = 5;
