import type { SeriesDatum } from "../area-chart";
import type { ChartCardProps } from "../chart-parts";

export type BarChartProps = ChartCardProps & {
  /** Names of the series, in the order of `values`. */
  series: string[];
  data: SeriesDatum[];
  /** `grouped` puts the bars of a place side by side, `stacked` on top of each other. */
  layout?: "grouped" | "stacked";
  /** Height of the plot in pixels. */
  height?: number;
};
