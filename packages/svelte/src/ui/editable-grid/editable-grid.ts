import type { HTMLAttributes } from "svelte/elements";

export const LABELS = { add: "Add a row", row: "Row {row}", yes: "Yes", no: "No", undone: "Undone" };

export type GridValue = string | number | boolean | null;

export type GridRow = Record<string, GridValue> & { id: string };

export type GridColumn = {
  key: string;
  header: string;
  /** `number` is right-aligned and keeps only numbers, `select` takes one of `options`, `checkbox` is on or off. */
  type?: "text" | "number" | "select" | "checkbox";
  options?: string[];
  /** Pixels. */
  width?: number;
  readOnly?: boolean;
  /** How a value is shown, such as with a currency. The cell is edited as the plain value. */
  format?: (value: GridValue) => string;
  /** Returns what is wrong with a value, or nothing. The cell turns red and says so. */
  validate?: (value: GridValue, row: GridRow) => string | undefined;
};

export type EditableGridProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "onchange"> & {
  /** What the table holds, read by screen readers. */
  "aria-label": string;
  columns: GridColumn[];
  rows?: GridRow[];
  defaultRows?: GridRow[];
  onRowsChange?: (rows: GridRow[]) => void;
  /** Adds a button under the last row. Return the new row. */
  onAddRow?: () => GridRow;
  labels?: Partial<typeof LABELS>;
};

export type Cell = { row: number; column: number };

/** Turns typed or pasted text into a value of the column. `undefined` when it can't be one. */
export function parse(column: GridColumn, text: string): GridValue | undefined {
  const value = text.trim();
  if (column.type === "checkbox") return /^(true|yes|1|x|✓)$/i.test(value);
  if (value === "") return column.type === "number" ? null : "";
  if (column.type === "number") {
    const number = Number(value.replace(/[^\d.eE+-]/g, ""));
    return Number.isFinite(number) && /\d/.test(value) ? number : undefined;
  }
  if (column.type === "select") return column.options?.find((option) => option.toLowerCase() === value.toLowerCase());
  return value;
}
