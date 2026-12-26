import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export const LABELS = { copy: "Copy {name}", copied: "Copied", empty: "Not set" };

export type KeyValueItem = {
  /** The name of the fact. */
  label: string;
  /** The fact. Leave it out when it is not known: the row says so. */
  value?: RenderNode;
  icon?: RenderNode;
  /** Adds a button that copies this text. */
  copy?: string;
};

export type KeyValueListProps = Omit<HTMLAttributes<HTMLDListElement>, "children"> & {
  items: KeyValueItem[];
  /** `rows` has the name left and the value right, `stacked` has the value under the name, `grid` sets those in columns. */
  layout?: "rows" | "stacked" | "grid";
  labels?: Partial<typeof LABELS>;
};
