export type TreeItem = {
  id: string;
  label: string;
  /** Text at the end of the row, such as a number of files. */
  detail?: string;
  disabled?: boolean;
  children?: TreeItem[];
};

export type Row = { item: TreeItem; level: number; parent: string | null; index: number; count: number };

export const leaves = (item: TreeItem): TreeItem[] => (item.children?.length ? item.children.flatMap(leaves) : [item]);

export const free = (item: TreeItem): string[] => (item.disabled ? [] : item.children?.length ? item.children.flatMap(free) : [item.id]);
