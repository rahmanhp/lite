import type { ChartCardProps, ChartLabels } from "../chart-parts";
import type { ChartItem } from "../donut-chart";

export const LABELS = { ofFirst: "of all", ofPrevious: "of the step before" };

export type FunnelChartProps = Omit<ChartCardProps, "labels"> & {
  /** The steps in order, the largest first. */
  data: ChartItem[];
  labels?: Partial<ChartLabels & typeof LABELS>;
};
