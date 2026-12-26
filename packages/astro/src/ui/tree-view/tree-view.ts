import type { Content } from "@/lib/content";

export type TreeViewItem = {
  id: string;
  label: string;
  /** A 16px icon before the label. A function gets whether the item is open, for a folder that opens. */
  icon?: Content | ((open: boolean) => Content);
  /** A short text at the end, such as a count. */
  detail?: Content;
  children?: readonly TreeViewItem[];
  disabled?: boolean;
};
export type Row = { item: TreeViewItem; parent?: string };
