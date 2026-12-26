import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export type TreeViewItem = {
  id: string;
  label: string;
  /** A 16px icon before the label. A function gets whether the item is open, for a folder that opens. */
  icon?: RenderNode | Snippet<[open: boolean]>;
  /** A short text at the end, such as a count. */
  detail?: RenderNode;
  children?: readonly TreeViewItem[];
  disabled?: boolean;
};

export type TreeViewProps = Omit<HTMLAttributes<HTMLUListElement>, "children" | "onselect" | "defaultValue"> & {
  /** Names the tree for screen readers. */
  "aria-label": string;
  items: readonly TreeViewItem[];
  /** The id of the chosen item. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** The ids of the open items. */
  expanded?: readonly string[];
  defaultExpanded?: readonly string[];
  onExpandedChange?: (ids: string[]) => void;
};

export type Row = { item: TreeViewItem; parent?: string };
