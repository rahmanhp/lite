import type { ChartCardProps } from "../chart-parts";

/** One place on the horizontal axis with a value for every series. */
export type SeriesDatum = { label: string; values: number[] };

export type AreaChartProps = ChartCardProps & {
  /** Names of the series, in the order of `values`. */
  series: string[];
  data: SeriesDatum[];
  /** Adds the series up, so the top line is the total. */
  stacked?: boolean;
  /** Height of the plot in pixels. */
  height?: number;
};
