import type { ChartCardProps, ChartLabels } from "../chart-parts";

export const LABELS = { min: "Lowest", q1: "Lower quarter", median: "Median", q3: "Upper quarter", max: "Highest", outliers: "Outliers" };

export type BoxDatum = {
  label: string;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  /** Single values far from the rest, drawn as dots. */
  outliers?: number[];
};

export type BoxPlotProps = Omit<ChartCardProps, "labels"> & {
  data: BoxDatum[];
  /** Height of the plot in pixels. */
  height?: number;
  labels?: Partial<ChartLabels & typeof LABELS>;
};
