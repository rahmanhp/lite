import {
  afterNextRender,
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  input,
  model,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { checkStrokeIcon, plusStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf } from "@/lib/reactive";
import { checkboxVariants } from "./checkbox";
import { fill } from "./input-utils";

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

/** The field on top of the cell while it is edited. */
@Component({
  selector: "lite-editable-grid-cell-editor",
  host: { style: "display: contents" },
  template: `
    @if (column().type === "select") {
      <select
        #field
        [attr.aria-label]="column().header"
        [value]="value()"
        (blur)="commit.emit(undefined)"
        [class]="fieldClass()"
        (change)="commit.emit($any($event.target).value)"
      >
        @if (!column().options?.includes(value())) {
          <option [value]="value()">{{ value() }}</option>
        }
        @for (option of column().options; track option) {
          <option [value]="option">{{ option }}</option>
        }
      </select>
    } @else {
      <input
        #field
        [attr.aria-label]="column().header"
        [value]="value()"
        (blur)="commit.emit(undefined)"
        [class]="fieldClass()"
        type="text"
        [attr.inputmode]="column().type === 'number' ? 'decimal' : undefined"
        (input)="changed.emit($any($event.target).value)"
      />
    }
  `,
})
class CellEditor {
  readonly column = input.required<GridColumn>();
  readonly value = input.required<string>();
  readonly changed = output<string>();
  /** Without a value: what was typed. */
  readonly commit = output<string | undefined>();
  private readonly field = viewChild<ElementRef<HTMLElement>>("field");
  protected readonly fieldClass = computed(() =>
    cn(
      "absolute inset-0 size-full bg-bg px-3 text-small text-fg shadow-[inset_0_0_0_2px_var(--color-link)] outline-none",
      this.column().type === "number" && "text-right",
    ),
  );
  constructor() {
    afterNextRender(() => this.field()?.nativeElement.focus());
  }
}

/**
 * A table people type in, like a spreadsheet. The arrow keys go from cell to cell, typing or Enter changes one, and copy,
 * paste and undo work as they expect.
 */
@Component({
  selector: "[liteEditableGrid]",
  imports: [CellEditor, Icon],
  host: { "[attr.aria-label]": "null", "data-slot": "editable-grid", "[class]": "classes()" },
  template: `
    <div class="overflow-x-auto">
      <table
        #tableRef
        role="grid"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-rowcount]="rows().length + 1"
        (keydown)="onKeyDown($event)"
        (copy)="onCopy($event)"
        (paste)="onPaste($event)"
        class="w-full table-fixed border-separate border-spacing-0 text-small text-fg"
        [style]="{ minWidth: (columns().reduce((sum, column) => sum + (column.width ?? 140), 44)) + 'px' }"
      >
        <thead>
          <tr class="bg-surface">
            <td class="h-9 w-11 border-b border-line"></td>
            @for (column of columns(); track column.key) {
              <th
                scope="col"
                [style]="{ width: column.width === undefined ? undefined : column.width + 'px' }"
                [class]="
                  cn(
                    'h-9 truncate border-b border-l border-line px-3 text-caption font-medium text-fg-muted',
                    column.type === 'number' ? 'text-right' : 'text-left'
                  )
                "
              >
                {{ column.header }}
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of rows(); track row.id; let r = $index) {
            <tr>
              <th
                scope="row"
                [attr.aria-label]="fill(l().row, { row: r + 1 })"
                [class]="
                  cn(
                    'h-9 border-line bg-surface text-center text-caption font-regular text-fg-muted tabular-nums',
                    r < rows().length - 1 && 'border-b'
                  )
                "
              >
                {{ r + 1 }}
              </th>
              @for (column of columns(); track column.key; let c = $index) {
                <td
                  role="gridcell"
                  [attr.data-cell]="r + '-' + c"
                  [attr.tabindex]="r === at().row && c === at().column && !(r === at().row && c === at().column && editing()) ? 0 : -1"
                  [attr.aria-selected]="r === at().row && c === at().column"
                  [attr.aria-readonly]="column.readOnly || undefined"
                  [attr.aria-invalid]="column.validate?.(row[column.key] ?? null, row) ? true : undefined"
                  [attr.title]="column.validate?.(row[column.key] ?? null, row)"
                  (focusin)="onTdFocusin(r, c)"
                  (click)="r === at().row && c === at().column && column.type === 'checkbox' ? edit({ row: r, column: c }) : null"
                  (dblclick)="
                    column.type !== 'checkbox' && !(r === at().row && c === at().column && editing()) ? edit({ row: r, column: c }) : null
                  "
                  [class]="
                    cn(
                      'relative h-9 border-l border-line px-3 outline-none focus:z-10 focus:shadow-[inset_0_0_0_2px_var(--color-link)]',
                      r < rows().length - 1 && 'border-b',
                      column.type === 'number' && 'text-right tabular-nums',
                      column.readOnly ? 'bg-surface text-fg-muted' : 'cursor-cell',
                      column.validate?.(row[column.key] ?? null, row) && 'bg-danger-subtle text-danger'
                    )
                  "
                >
                  @if (column.type === "checkbox") {
                    <span class="flex justify-center">
                      <span
                        aria-hidden="true"
                        [attr.data-state]="(row[column.key] ?? null) === true ? 'checked' : 'unchecked'"
                        [class]="checkboxVariants({ size: 'sm' })"
                      >
                        @if ((row[column.key] ?? null) === true) {
                          <svg [liteIcon]="checkStrokeIcon"></svg>
                        }
                      </span>
                      <span class="sr-only">{{ (row[column.key] ?? null) === true ? l().yes : l().no }}</span>
                    </span>
                  } @else {
                    <span class="block truncate">{{
                      column.format && (row[column.key] ?? null) !== null && (row[column.key] ?? null) !== ""
                        ? column.format(row[column.key] ?? null)
                        : String(row[column.key] ?? "")
                    }}</span>
                  }
                  @if (column.validate?.(row[column.key] ?? null, row)) {
                    <span class="sr-only"> , {{ column.validate?.(row[column.key] ?? null, row) }}</span>
                  }
                  @if (r === at().row && c === at().column && editing()) {
                    <lite-editable-grid-cell-editor
                      [column]="column"
                      [value]="draft() ?? ''"
                      (changed)="draft.set($event)"
                      (commit)="commit($event)"
                    ></lite-editable-grid-cell-editor>
                  }
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
    @if (onAddRow()) {
      <button
        type="button"
        (click)="onButtonClick()"
        class="flex h-9 w-full cursor-pointer items-center gap-2 border-t border-line px-3.5 text-small text-fg-muted -outline-offset-2 transition-colors hover:bg-muted hover:text-fg"
      >
        <svg [liteIcon]="plusStrokeIcon" class="size-4"></svg>&ngsp;{{ l().add }}
      </button>
    }
    <span role="status" class="sr-only">{{ said() }}</span>
  `,
})
export class EditableGrid {
  /** What the grid holds. */
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly columns = input.required<GridColumn[]>();
  readonly rows = model<GridRow[]>([]);
  /** Adds a button under the last row. Return the new row. */
  readonly onAddRow = input<(() => GridRow) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly active = signal<Cell>({ row: 0, column: 0 });
  /** The text in the cell that is being edited. */
  protected readonly draft = signal<string | null>(null);
  protected readonly said = signal("");
  private past: GridRow[][] = [];
  private readonly tableRef = viewChild<unknown, ElementRef<HTMLTableElement>>("tableRef", { read: ElementRef });
  protected readonly table = elementOf(this.tableRef);
  /** The focus follows the active cell, but only once people are in the grid. */
  private follow = false;
  protected readonly at = computed<Cell>(
    () => ({
      row: Math.min(this.active().row, this.rows().length - 1),
      column: Math.min(this.active().column, this.columns().length - 1),
    }),
    // New data alone must not move the focus.
    { equal: (a, b) => a.row === b.row && a.column === b.column },
  );
  protected readonly editing = computed(() => this.draft() !== null);
  protected save(next: GridRow[]) {
    this.past = [...this.past.slice(-49), this.rows()];
    this.rows.set(next);
  }
  protected set(cell: Cell, value: GridValue) {
    const column = this.columns()[cell.column];
    if (column.readOnly || this.rows()[cell.row][column.key] === value) return;
    this.save(this.rows().map((row, i) => (i === cell.row ? { ...row, [column.key]: value } : row)));
  }
  protected go(row: number, column: number) {
    this.follow = true;
    this.active.set({
      row: Math.min(this.rows().length - 1, Math.max(0, row)),
      column: Math.min(this.columns().length - 1, Math.max(0, column)),
    });
  }
  protected edit(cell: Cell, text?: string) {
    const column = this.columns()[cell.column];
    if (column.readOnly) return;
    const value = this.rows()[cell.row][column.key];
    if (column.type === "checkbox") this.set(cell, value !== true);
    else this.draft.set(text ?? String(value ?? ""));
  }
  /** Saves what was typed; text that is no number or no option is dropped. */
  protected commit(text = this.draft()) {
    if (text === null) return;
    const value = parse(this.columns()[this.at().column], text);
    this.draft.set(null);
    if (value !== undefined) this.set(this.at(), value);
  }
  protected onKeyDown(event: KeyboardEvent) {
    if (event.isComposing) return;
    const { key, shiftKey } = event;
    const command = event.ctrlKey || event.metaKey;
    if (this.editing()) {
      if (key === "Enter") {
        this.commit();
        this.go(this.at().row + (shiftKey ? -1 : 1), this.at().column);
      } else if (key === "Tab") {
        this.commit();
        this.go(this.at().row, this.at().column + (shiftKey ? -1 : 1));
      } else if (key === "Escape") this.draft.set(null);
      else return;
      event.preventDefault();
      return;
    }
    if (command && key.toLowerCase() === "z") {
      const last = this.past.pop();
      if (!last) return;
      this.rows.set(last);
      this.said.set(this.l().undone);
    } else if (command && key === "Home") this.go(0, 0);
    else if (command && key === "End") this.go(this.rows().length - 1, this.columns().length - 1);
    else if (command || event.altKey) return;
    else if (key === "ArrowDown") this.go(this.at().row + 1, this.at().column);
    else if (key === "ArrowUp") this.go(this.at().row - 1, this.at().column);
    else if (key === "ArrowRight") this.go(this.at().row, this.at().column + 1);
    else if (key === "ArrowLeft") this.go(this.at().row, this.at().column - 1);
    else if (key === "Home") this.go(this.at().row, 0);
    else if (key === "End") this.go(this.at().row, this.columns().length - 1);
    else if (key === "PageDown") this.go(this.at().row + 10, this.at().column);
    else if (key === "PageUp") this.go(this.at().row - 10, this.at().column);
    else if (key === "Enter" || key === "F2") this.edit(this.at());
    else if (key === "Delete" || key === "Backspace")
      this.set(
        this.at(),
        this.columns()[this.at().column].type === "checkbox" ? false : this.columns()[this.at().column].type === "number" ? null : "",
      );
    else if (key === " " && this.columns()[this.at().column].type === "checkbox") this.edit(this.at());
    // A list of options opens instead of taking the letter.
    else if (key.length === 1 && this.columns()[this.at().column].type !== "checkbox")
      this.edit(this.at(), this.columns()[this.at().column].type === "select" ? undefined : key);
    else return;
    event.preventDefault();
  }
  protected onCopy(event: ClipboardEvent) {
    if (this.editing() || this.rows().length === 0) return;
    event.clipboardData?.setData("text/plain", String(this.rows()[this.at().row][this.columns()[this.at().column].key] ?? ""));
    event.preventDefault();
  }
  /** Cells from a spreadsheet: tabs between columns, a new line for each row. */
  protected onPaste(event: ClipboardEvent) {
    if (this.editing()) return;
    event.preventDefault();
    const lines = (event.clipboardData?.getData("text/plain") ?? "")
      .replace(/\r?\n$/, "")
      .split(/\r?\n/)
      .map((line) => line.split("\t"));
    this.save(
      this.rows().map((row, r) => {
        const cells = lines[r - this.at().row];
        if (!cells) return row;
        const next = { ...row };
        cells.forEach((text, c) => {
          const column = this.columns()[this.at().column + c];
          const value = column && !column.readOnly ? parse(column, text) : undefined;
          if (value !== undefined) next[column.key] = value;
        });
        return next;
      }),
    );
  }
  protected onButtonClick() {
    const onAddRow = this.onAddRow();
    if (!onAddRow) return;
    const row = this.rows().length;
    this.save([...this.rows(), onAddRow()]);
    this.follow = true;
    this.active.set({ row, column: 0 });
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("w-full overflow-hidden rounded-lg border border-line bg-bg text-left", this.userClass()));
  protected onTdFocusin(r: any, c: any) {
    this.follow = true;
    if (!(r === this.at().row && c === this.at().column)) this.active.set({ row: r, column: c });
  }
  protected readonly cn = cn;
  protected readonly fill = fill;
  protected readonly checkboxVariants = checkboxVariants;
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly String = String;
  protected readonly plusStrokeIcon = plusStrokeIcon;
  constructor() {
    afterRenderEffect(() => {
      const [table, { row, column }, editing] = [this.table(), this.at(), this.editing()];
      if (this.follow && !editing) table?.querySelector<HTMLElement>(`[data-cell="${row}-${column}"]`)?.focus();
    });
  }
}
