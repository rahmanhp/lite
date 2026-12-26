import type { HTMLTableAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export const LABELS = { feature: "Feature", yes: "Included", no: "Not included" };

export type ComparisonColumn = {
  id: string;
  name: string;
  /** Under the name, such as a price. */
  detail?: RenderNode;
  /** A word that sets this one apart, such as "Popular". The column gets a quiet color. */
  badge?: string;
  /** A button under the detail. */
  action?: RenderNode;
};

export type ComparisonRow = {
  label: string;
  detail?: string;
  /** By column id: `true` is a check, `false` a dash, or the text or element to show. */
  values: Record<string, RenderNode>;
};

export type ComparisonTableProps = Omit<HTMLTableAttributes, "children"> & {
  /** What is compared, read by screen readers. */
  caption: string;
  columns: ComparisonColumn[];
  groups: { title?: string; rows: ComparisonRow[] }[];
  labels?: Partial<typeof LABELS>;
};
