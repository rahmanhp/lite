/** @jsxImportSource preact */
import type { Content } from "@/lib/content";
import type { DataTableLabels } from "./data-table";
import { DataTable as Table } from "./preact";

/** A row the server has worked out: functions stay there, the browser gets what they returned. */
export type DrawnRow = { id: string; search: string; cells: Record<string, Content>; sort: Record<string, number | string> };
export type DrawnColumn = { key: string; header: string; sorts: boolean; align?: "start" | "end"; className?: string };
/** Texts with a name in braces, because functions can't go to the browser. */
export type Labels = Omit<DataTableLabels, "selectRow" | "selected"> & {
  /** `Select invoice {id}` */
  selectRow: string;
  /** `{count} of {total} selected` */
  selected: string;
};
export type TableProps = { columns: DrawnColumn[]; rows: DrawnRow[]; searches: boolean; labels: Labels; pageSize?: number; toolbar?: Content; className?: string };

const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (all, name: string) => String(values[name] ?? all));

export function DataTable({ columns, rows, searches, labels, ...props }: TableProps) {
  return (
    <Table<DrawnRow>
      columns={columns.map(({ sorts, ...column }) => ({
        ...column,
        cell: (row) => row.cells[column.key],
        sortValue: sorts ? (row) => row.sort[column.key] : undefined,
      }))}
      rows={rows}
      getRowId={(row) => row.id}
      searchText={searches ? (row) => row.search : undefined}
      labels={{
        ...labels,
        selectRow: (id) => fill(labels.selectRow, { id }),
        selected: (count, total) => fill(labels.selected, { count, total }),
      }}
      {...props}
    />
  );
}
