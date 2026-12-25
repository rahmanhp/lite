import type { VNodeChild } from "vue";

export const LABELS = { feature: "Feature", yes: "Included", no: "Not included" };

export type ComparisonColumn = {
  id: string;
  name: string;
  /** Under the name, such as a price. */
  detail?: VNodeChild;
  /** A word that sets this one apart, such as "Popular". The column gets a quiet color. */
  badge?: string;
  /** A button under the detail. */
  action?: VNodeChild;
};

export type ComparisonRow = {
  label: string;
  detail?: string;
  /** By column id: `true` is a check, `false` a dash, or the text or element to show. */
  values: Record<string, VNodeChild>;
};
