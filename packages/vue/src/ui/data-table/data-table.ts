import type { VNodeChild } from "vue";

export type DataTableColumn<Row> = {
  key: string;
  header: string;
  cell: (row: Row) => VNodeChild;
  /** Makes the header a sort button; the value is compared as a number or as text. */
  sortValue?: (row: Row) => number | string;
  align?: "start" | "end";
  className?: string;
};

export type DataTableLabels = {
  search: string;
  selectAll: string;
  selectRow: (id: string) => string;
  selected: (count: number, total: number) => string;
  previous: string;
  next: string;
  empty: string;
};

export type Sort = { key: string; dir: "ascending" | "descending" } | null;
