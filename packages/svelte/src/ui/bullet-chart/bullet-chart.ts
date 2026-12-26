import type { ChartCardProps, ChartLabels } from "../chart-parts";

export const LABELS = { target: "Target" };

export type BulletItem = {
  label: string;
  value: number;
  target?: number;
  /** The end of the row; by default the highest of value, target and ranges. */
  max?: number;
  /** Ends of the shaded ranges behind the bar, from low to high, such as poor and fair. */
  ranges?: number[];
};

export type BulletChartProps = Omit<ChartCardProps, "labels"> & {
  data: BulletItem[];
  labels?: Partial<ChartLabels & typeof LABELS>;
};

/** Range shades, the darkest for the lowest range. */
export const SHADES = ["bg-line-strong", "bg-line", "bg-muted"];
