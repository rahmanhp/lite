import type { ChartCardProps } from "../chart-parts";
import type { ChartItem } from "../donut-chart";

export type RadialChartProps = ChartCardProps & {
  /** Up to four rings, the first one outside. */
  data: ChartItem[];
  /** The value of a full ring. */
  max?: number;
};

export const OUTER = 45;

export const STEP = 11;

export const WIDTH = 7;
