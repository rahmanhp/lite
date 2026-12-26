import type { ChartCardProps, ChartLabels } from "../chart-parts";

export const LABELS = { open: "Open", high: "High", low: "Low", close: "Close", up: "Up", down: "Down" };

export type Candle = { label: string; open: number; high: number; low: number; close: number };

export type CandlestickChartProps = Omit<ChartCardProps, "labels"> & {
  data: Candle[];
  /** Height of the plot in pixels. */
  height?: number;
  labels?: Partial<ChartLabels & typeof LABELS>;
};
