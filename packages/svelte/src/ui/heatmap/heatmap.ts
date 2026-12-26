import type { ChartCardProps, ChartLabels } from "../chart-parts";

export const LABELS = { less: "Less", more: "More" };

export type HeatmapProps = Omit<ChartCardProps, "labels"> & {
  /** Names across the top, such as hours. */
  columns: string[];
  /** A row per name; `null` leaves a cell empty. */
  rows: { label: string; values: (number | null)[] }[];
  /** Writes the number in every cell. Use it with eight columns or fewer. */
  showValues?: boolean;
  labels?: Partial<ChartLabels & typeof LABELS>;
};

/** Five steps of one color, light to dark; the text color of each reads well on it in Light and Dark. */
export const STEPS = [
  "bg-primary/10 text-fg",
  "bg-primary/25 text-fg",
  "bg-primary/45 text-fg",
  "bg-primary/60 text-fg",
  "bg-primary text-primary-fg",
];
