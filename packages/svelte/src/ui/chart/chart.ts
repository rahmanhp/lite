import type { HTMLAttributes } from "svelte/elements";

export type ChartDatum = { label: string; value: number };

export type ChartProps = Omit<HTMLAttributes<HTMLElement>, "children" | "title"> & {
  type?: "bar" | "line";
  title: string;
  /** The series name shown in the legend, such as "This year". */
  series: string;
  data: ChartDatum[];
  /** Formats values for the data table read by screen readers. */
  format?: (value: number) => string;
};

export const W = 360;

export const H = 140;

export const GRID = [0, 1, 2, 3];

export const BAR = 36;
