import type { HTMLAttributes } from "svelte/elements";

export const LABELS = {
  available: "Available",
  chosen: "Chosen",
  search: "Search {list}",
  empty: "Nothing here",
  noMatch: "Nothing found",
  count: "{selected} of {total}",
  add: "Move selected to {list}",
  addAll: "Move all to {list}",
  moved: "{count} moved to {list}",
};

export type TransferItem = { id: string; label: string; detail?: string; disabled?: boolean };

export type TransferListProps = Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onchange" | "children"> & {
  items: TransferItem[];
  /** Ids in the second list, in their order. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (ids: string[]) => void;
  /** Shows a search field above each list. */
  searchable?: boolean;
  labels?: Partial<typeof LABELS>;
};

export type PaneProps = {
  title: string;
  items: TransferItem[];
  picked: string[];
  onPick: (ids: string[]) => void;
  onMove: (ids: string[]) => void;
  searchable: boolean;
  labels: typeof LABELS;
};
