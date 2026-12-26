import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";
import type { ChartFormat } from "../chart-utils";

/**
 * Shared parts of the chart components: the card with its title, legend and table, the axes, and the plot that shows
 * the values of a mark on hover, on touch and with the arrow keys. Everything is placed in percent, so a chart is
 * complete in the server's HTML and needs no measuring.
 */
export const LABELS = {
  /** Read after the title when the plot gets focus. */
  hint: "Use the arrow keys to read the values",
  name: "Name",
  value: "Value",
  total: "Total",
};

export type ChartLabels = typeof LABELS;

export const chartLabels = (labels?: Partial<ChartLabels>): ChartLabels => ({ ...LABELS, ...labels });

/** Props that every chart in a card takes. */
export type ChartCardProps = Omit<HTMLAttributes<HTMLElement>, "children" | "title"> & {
  /** Says what the chart measures, such as "Visitors". */
  title: string;
  /** One line under the title, such as the period. */
  description?: RenderNode;
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  format?: ChartFormat;
  locale?: string;
  /** Shows the table with the numbers under the chart. Screen readers always get it. */
  showTable?: boolean;
  /** Replaces the built-in words. */
  labels?: Partial<ChartLabels>;
};

export type ChartTableData = { columns: string[]; rows: { label: string; cells: string[] }[] };

export type ChartFrameProps = Omit<ChartCardProps, "format" | "locale" | "labels"> & { table: ChartTableData; children: Snippet };

export type LegendItem = { label: string; tone: string; value?: string };

/** A mark or a position on the axis that can be read: where its tooltip sits (in percent of the plot) and what it says. */
export type ChartPoint = { x: number; y: number; label: string; rows: { label?: string; value: string; tone?: string }[] };

export type ChartPlotProps = {
  title: string;
  hint: string;
  points: ChartPoint[];
  /** What the pointer picks: the mark under it (`data-point`), or else the nearest point across, down or both ways. */
  track?: "mark" | "x" | "y" | "xy";
  /** How many points the up and down keys move, for a grid. */
  step?: number;
  class?: string;
  children: Snippet<[active: number | null]>;
};

export const NEAR = 32;

export type AxisLabel = { at: number; text: string };

export type ChartAxesProps = {
  /** Ticks of the vertical axis, lowest first and evenly spaced. */
  ticks: number[];
  tickFormat: (value: number) => string;
  /** Labels under the plot, placed in percent. */
  across: AxisLabel[];
  /** Height of the plot in pixels. */
  height: number;
  /** Leaves out every other label where they do not fit. For points in time, not for names. */
  thin?: boolean;
  children: Snippet;
};

export const MAX_ACROSS = 7;

/** Width in pixels that a row of labels needs, and what to do with the labels in a plot that is narrower. */
export const THIN = [
  { upTo: 200, hide: "", grow: "" },
  { upTo: 256, hide: "@max-[16rem]:hidden", grow: "@max-[16rem]:max-w-[calc(var(--room)*2)]" },
  { upTo: 336, hide: "@max-[21rem]:hidden", grow: "@max-[21rem]:max-w-[calc(var(--room)*2)]" },
  { upTo: Infinity, hide: "@max-[31rem]:hidden", grow: "@max-[31rem]:max-w-[calc(var(--room)*2)]" },
];
