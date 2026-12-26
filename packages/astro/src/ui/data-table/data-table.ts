import type { Content } from "@/lib/content";

export type DataTableColumn<Row> = {
  key: string;
  header: string;
  cell: (row: Row) => Content;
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
export type DataTableProps<Row> = {
  columns: DataTableColumn<Row>[];
  rows: Row[];
  getRowId: (row: Row) => string;
  /** Text the search field matches against (case-insensitive). */
  searchText?: (row: Row) => string;
  pageSize?: number;
  labels: DataTableLabels;
  /** Extra controls next to the search field, such as a filter button. */
  toolbar?: Content;
  className?: string;
};
export type Sort = { key: string; dir: "ascending" | "descending" } | null;
