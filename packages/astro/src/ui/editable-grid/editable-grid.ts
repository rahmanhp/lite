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
  /** How a value is shown, such as with a currency: options of `Intl.NumberFormat`, or a function. The cell is edited as the plain value. */
  format?: Intl.NumberFormatOptions | ((value: GridValue) => string);
  /** Returns what is wrong with a value, or nothing. The cell turns red and says so. */
  validate?: (value: GridValue, row: GridRow) => string | undefined;
};
export const format = (column: GridColumn, value: GridValue): string => {
  if (!column.format || value === null || value === "") return String(value ?? "");
  return typeof column.format === "function" ? column.format(value) : new Intl.NumberFormat("en-US", column.format).format(Number(value));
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
