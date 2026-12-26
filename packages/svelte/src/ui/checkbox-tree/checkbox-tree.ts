import type { HTMLAttributes } from "svelte/elements";

export type TreeItem = {
  id: string;
  label: string;
  /** Text at the end of the row, such as a number of files. */
  detail?: string;
  disabled?: boolean;
  children?: TreeItem[];
};

export type CheckboxTreeProps = Omit<HTMLAttributes<HTMLUListElement>, "defaultValue" | "onchange" | "children"> & {
  items: TreeItem[];
  /** Ids of the checked items at the ends of the branches. A branch follows from what is in it. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (ids: string[]) => void;
  /** Ids of the branches that start open. */
  defaultExpanded?: string[];
  name?: string;
  "aria-label"?: string;
};

export type Row = { item: TreeItem; level: number; parent: string | null; index: number; count: number };

export const leaves = (item: TreeItem): TreeItem[] => (item.children?.length ? item.children.flatMap(leaves) : [item]);

export const free = (item: TreeItem): string[] => (item.disabled ? [] : item.children?.length ? item.children.flatMap(free) : [item.id]);
