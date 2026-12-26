import type { SVGAttributes } from "svelte/elements";
import type { Fade } from "../fade-mask";

export type GridPatternProps = Omit<SVGAttributes<SVGSVGElement>, "children"> & {
  /** The side of a square, in px. */
  size?: number;
  /** Broken lines. */
  dashed?: boolean;
  /** Squares to fill, as [column, row] from the top left. */
  squares?: readonly (readonly [number, number])[];
  /** Lets the filled squares come and go, one after the other. */
  pulse?: boolean;
  fade?: Fade;
};
