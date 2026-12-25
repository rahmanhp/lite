"use client";

import { CheckStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react";
import { useEffect, useRef, useState, type ClipboardEvent, type ComponentProps, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { checkboxVariants } from "./checkbox";
import { fill, useControlled } from "./input-utils";

const LABELS = { add: "Add a row", row: "Row {row}", yes: "Yes", no: "No", undone: "Undone" };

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

export type EditableGridProps = Omit<ComponentProps<"div">, "children" | "onChange"> & {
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

type Cell = { row: number; column: number };

/** Turns typed or pasted text into a value of the column. `undefined` when it can't be one. */
function parse(column: GridColumn, text: string): GridValue | undefined {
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

/**
 * A table people type in, like a spreadsheet. The arrow keys go from cell to cell, typing or Enter changes one, and copy,
 * paste and undo work as they expect.
 */
export function EditableGrid({ columns, rows: rowsProp, defaultRows = [], onRowsChange, onAddRow, labels, className, ...props }: EditableGridProps) {
  const l = { ...LABELS, ...labels };
  const [rows, setRows] = useControlled(rowsProp, defaultRows, onRowsChange);
  const [active, setActive] = useState<Cell>({ row: 0, column: 0 });
  /** The text in the cell that is being edited. */
  const [draft, setDraft] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const past = useRef<GridRow[][]>([]);
  const table = useRef<HTMLTableElement>(null);
  /** The focus follows the active cell, but only once people are in the grid. */
  const follow = useRef(false);

  const at: Cell = { row: Math.min(active.row, rows.length - 1), column: Math.min(active.column, columns.length - 1) };
  const editing = draft !== null;
  useEffect(() => {
    if (!follow.current || editing) return;
    table.current?.querySelector<HTMLElement>(`[data-cell="${at.row}-${at.column}"]`)?.focus();
  }, [at.row, at.column, editing]);

  const save = (next: GridRow[]) => {
    past.current = [...past.current.slice(-49), rows];
    setRows(next);
  };
  const set = (cell: Cell, value: GridValue) => {
    const column = columns[cell.column];
    if (column.readOnly || rows[cell.row][column.key] === value) return;
    save(rows.map((row, i) => (i === cell.row ? { ...row, [column.key]: value } : row)));
  };
  const go = (row: number, column: number) => {
    follow.current = true;
    setActive({ row: Math.min(rows.length - 1, Math.max(0, row)), column: Math.min(columns.length - 1, Math.max(0, column)) });
  };
  const edit = (cell: Cell, text?: string) => {
    const column = columns[cell.column];
    if (column.readOnly) return;
    const value = rows[cell.row][column.key];
    if (column.type === "checkbox") set(cell, value !== true);
    else setDraft(text ?? String(value ?? ""));
  };
  /** Saves what was typed; text that is no number or no option is dropped. */
  const commit = (text = draft) => {
    if (text === null) return;
    const value = parse(columns[at.column], text);
    setDraft(null);
    if (value !== undefined) set(at, value);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    if (event.nativeEvent.isComposing) return;
    const { key, shiftKey } = event;
    const command = event.ctrlKey || event.metaKey;
    if (editing) {
      if (key === "Enter") {
        commit();
        go(at.row + (shiftKey ? -1 : 1), at.column);
      } else if (key === "Tab") {
        commit();
        go(at.row, at.column + (shiftKey ? -1 : 1));
      } else if (key === "Escape") setDraft(null);
      else return;
      event.preventDefault();
      return;
    }
    if (command && key.toLowerCase() === "z") {
      const last = past.current.pop();
      if (!last) return;
      setRows(last);
      setSaid(l.undone);
    } else if (command && key === "Home") go(0, 0);
    else if (command && key === "End") go(rows.length - 1, columns.length - 1);
    else if (command || event.altKey) return;
    else if (key === "ArrowDown") go(at.row + 1, at.column);
    else if (key === "ArrowUp") go(at.row - 1, at.column);
    else if (key === "ArrowRight") go(at.row, at.column + 1);
    else if (key === "ArrowLeft") go(at.row, at.column - 1);
    else if (key === "Home") go(at.row, 0);
    else if (key === "End") go(at.row, columns.length - 1);
    else if (key === "PageDown") go(at.row + 10, at.column);
    else if (key === "PageUp") go(at.row - 10, at.column);
    else if (key === "Enter" || key === "F2") edit(at);
    else if (key === "Delete" || key === "Backspace") set(at, columns[at.column].type === "checkbox" ? false : columns[at.column].type === "number" ? null : "");
    else if (key === " " && columns[at.column].type === "checkbox") edit(at);
    // A list of options opens instead of taking the letter.
    else if (key.length === 1 && columns[at.column].type !== "checkbox") edit(at, columns[at.column].type === "select" ? undefined : key);
    else return;
    event.preventDefault();
  };
  const onCopy = (event: ClipboardEvent) => {
    if (editing || rows.length === 0) return;
    event.clipboardData.setData("text/plain", String(rows[at.row][columns[at.column].key] ?? ""));
    event.preventDefault();
  };
  /** Cells from a spreadsheet: tabs between columns, a new line for each row. */
  const onPaste = (event: ClipboardEvent) => {
    if (editing) return;
    event.preventDefault();
    const lines = event.clipboardData.getData("text/plain").replace(/\r?\n$/, "").split(/\r?\n/).map((line) => line.split("\t"));
    save(
      rows.map((row, r) => {
        const cells = lines[r - at.row];
        if (!cells) return row;
        const next = { ...row };
        cells.forEach((text, c) => {
          const column = columns[at.column + c];
          const value = column && !column.readOnly ? parse(column, text) : undefined;
          if (value !== undefined) next[column.key] = value;
        });
        return next;
      }),
    );
  };

  return (
    <div data-slot="editable-grid" className={cn("w-full overflow-hidden rounded-lg border border-line bg-bg text-left", className)}>
      <div className="overflow-x-auto">
        <table
          ref={table}
          role="grid"
          aria-label={props["aria-label"]}
          aria-rowcount={rows.length + 1}
          onKeyDown={onKeyDown}
          onCopy={onCopy}
          onPaste={onPaste}
          className="w-full table-fixed border-separate border-spacing-0 text-small text-fg"
          style={{ minWidth: columns.reduce((sum, column) => sum + (column.width ?? 140), 44) }}
        >
          <thead>
            <tr className="bg-surface">
              <td className="h-9 w-11 border-b border-line" />
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  style={{ width: column.width }}
                  className={cn("h-9 truncate border-b border-l border-line px-3 text-caption font-medium text-fg-muted", column.type === "number" ? "text-right" : "text-left")}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={row.id}>
                <th scope="row" aria-label={fill(l.row, { row: r + 1 })} className={cn("h-9 border-line bg-surface text-center text-caption font-regular text-fg-muted tabular-nums", r < rows.length - 1 && "border-b")}>
                  {r + 1}
                </th>
                {columns.map((column, c) => {
                  const on = r === at.row && c === at.column;
                  const value = row[column.key] ?? null;
                  const wrong = column.validate?.(value, row);
                  const text = column.format && value !== null && value !== "" ? column.format(value) : String(value ?? "");
                  return (
                    <td
                      key={column.key}
                      role="gridcell"
                      data-cell={`${r}-${c}`}
                      tabIndex={on && !(on && editing) ? 0 : -1}
                      aria-selected={on}
                      aria-readonly={column.readOnly || undefined}
                      aria-invalid={wrong ? true : undefined}
                      title={wrong}
                      onFocus={() => {
                        follow.current = true;
                        if (!on) setActive({ row: r, column: c });
                      }}
                      onClick={() => on && column.type === "checkbox" && edit({ row: r, column: c })}
                      onDoubleClick={() => column.type !== "checkbox" && !(on && editing) && edit({ row: r, column: c })}
                      className={cn(
                        "relative h-9 border-l border-line px-3 outline-none focus:z-10 focus:shadow-[inset_0_0_0_2px_var(--color-link)]",
                        r < rows.length - 1 && "border-b",
                        column.type === "number" && "text-right tabular-nums",
                        column.readOnly ? "bg-surface text-fg-muted" : "cursor-cell",
                        wrong && "bg-danger-subtle text-danger",
                      )}
                    >
                      {column.type === "checkbox" ? (
                        <span className="flex justify-center">
                          <span aria-hidden="true" data-state={value === true ? "checked" : "unchecked"} className={checkboxVariants({ size: "sm" })}>
                            {value === true && <CheckStrokeIcon />}
                          </span>
                          <span className="sr-only">{value === true ? l.yes : l.no}</span>
                        </span>
                      ) : (
                        <span className="block truncate">{text}</span>
                      )}
                      {wrong && <span className="sr-only">, {wrong}</span>}
                      {on && editing && (
                        <CellEditor column={column} value={draft} onChange={setDraft} onCommit={commit} />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {onAddRow && (
        <button
          type="button"
          onClick={() => {
            save([...rows, onAddRow()]);
            follow.current = true;
            setActive({ row: rows.length, column: 0 });
          }}
          className="flex h-9 w-full cursor-pointer items-center gap-2 border-t border-line px-3.5 text-small text-fg-muted -outline-offset-2 transition-colors hover:bg-muted hover:text-fg"
        >
          <PlusStrokeIcon aria-hidden="true" className="size-4" />
          {l.add}
        </button>
      )}
      <span role="status" className="sr-only">
        {said}
      </span>
    </div>
  );
}

/** The field on top of the cell while it is edited. */
function CellEditor({ column, value, onChange, onCommit }: { column: GridColumn; value: string; onChange: (value: string) => void; onCommit: (value?: string) => void }) {
  const field = useRef<HTMLInputElement & HTMLSelectElement>(null);
  useEffect(() => field.current?.focus(), []);
  const shared = {
    ref: field,
    "aria-label": column.header,
    value,
    onBlur: () => onCommit(),
    className: cn("absolute inset-0 size-full bg-bg px-3 text-small text-fg shadow-[inset_0_0_0_2px_var(--color-link)] outline-none", column.type === "number" && "text-right"),
  };
  if (column.type === "select") {
    return (
      <select {...shared} onChange={(event) => onCommit(event.target.value)}>
        {!column.options?.includes(value) && <option value={value}>{value}</option>}
        {column.options?.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  }
  return <input {...shared} type="text" inputMode={column.type === "number" ? "decimal" : undefined} onChange={(event) => onChange(event.target.value)} />;
}
