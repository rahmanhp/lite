import type { ChartCardProps, ChartLabels } from "../chart-parts";

export const LABELS = { up: "Increase", down: "Decrease", balance: "Balance" };

export type WaterfallStep = {
  label: string;
  /** A change, up or down. For a total it is left out, or it sets the balance, such as the opening one. */
  value?: number;
  /** Draws the balance so far as a full bar. */
  total?: boolean;
};

export type WaterfallChartProps = Omit<ChartCardProps, "labels"> & {
  data: WaterfallStep[];
  /** Height of the plot in pixels. */
  height?: number;
  labels?: Partial<ChartLabels & typeof LABELS>;
};

export type Step = { label: string; total: boolean; from: number; to: number; up: boolean; tone: string };
