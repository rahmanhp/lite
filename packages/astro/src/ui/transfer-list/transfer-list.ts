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
export type PaneProps = {
  title: string;
  items: TransferItem[];
  picked: string[];
  onPick: (ids: string[]) => void;
  onMove: (ids: string[]) => void;
  searchable: boolean;
  labels: typeof LABELS;
};
