import type { VNodeChild } from "vue";

export type TreeViewItem = {
  id: string;
  label: string;
  /** A 16px icon before the label. A function gets whether the item is open, for a folder that opens. */
  icon?: VNodeChild | ((open: boolean) => VNodeChild);
  /** A short text at the end, such as a count. */
  detail?: VNodeChild;
  children?: readonly TreeViewItem[];
  disabled?: boolean;
};

export type Row = { item: TreeViewItem; parent?: string };

/** What every level of the tree shares. */
export type Tree = {
  open: readonly string[];
  chosen: string;
  /** The one row that Tab stops at. */
  stop?: string;
  focus: (id: string) => void;
  keydown: (event: KeyboardEvent, item: TreeViewItem) => void;
  pick: (item: TreeViewItem) => void;
};
