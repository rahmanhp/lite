import type { ChartCardProps } from "../chart-parts";
import type { ChartFormat } from "../chart-utils";

export type ScatterSeries = { name: string; points: { x: number; y: number; label?: string }[] };

export type ScatterChartProps = ChartCardProps & {
  /** Up to three groups. */
  series: ScatterSeries[];
  /** What the horizontal axis measures. */
  xLabel: string;
  /** What the vertical axis measures. */
  yLabel: string;
  /** How numbers on the horizontal axis are written; `format` is for the vertical one. */
  xFormat?: ChartFormat;
  /** Height of the plot in pixels. */
  height?: number;
};
