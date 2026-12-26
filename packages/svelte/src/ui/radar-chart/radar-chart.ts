import type { SeriesDatum } from "../area-chart";
import type { ChartCardProps } from "../chart-parts";

export type RadarChartProps = ChartCardProps & {
  /** Up to three series, or the shapes hide each other. */
  series: string[];
  /** Three or more measures, all on the same scale. */
  data: SeriesDatum[];
  /** The value at the edge; by default a round number above the highest one. */
  max?: number;
};

export const R = 40;

export const RINGS = [0.25, 0.5, 0.75, 1];
