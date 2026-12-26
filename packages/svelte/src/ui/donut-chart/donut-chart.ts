import type { ChartCardProps } from "../chart-parts";

/** A name with one number: a part, a stage, a tile. */
export type ChartItem = { label: string; value: number };

export type DonutChartProps = ChartCardProps & {
  /** Up to five parts; combine the rest into "Other". */
  data: ChartItem[];
  /** The words under the total in the middle. */
  centerLabel?: string;
};

export const R = 42;

export const C = 2 * Math.PI * R;

export const GAP = 1.5;
