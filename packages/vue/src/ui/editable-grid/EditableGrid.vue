<script setup lang="ts">
import { CheckStrokeIcon, PlusStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, shallowRef, useTemplateRef, watch } from "vue";
import { cn } from "@/lib/cn";
import { checkboxVariants } from "../checkbox";
import { fill, useControlled } from "../input-utils";
import CellEditor from "./CellEditor.vue";
import { type Cell, type GridColumn, type GridRow, type GridValue, LABELS, parse } from "./editable-grid";

/**
 * A table people type in, like a spreadsheet. The arrow keys go from cell to cell, typing or Enter changes one, and copy,
 * paste and undo work as they expect.
 */

const {
  class: className,
  ariaLabel,
  columns,
  rows: rowsProp,
  defaultRows = [],
  onAddRow,
  labels,
} = defineProps<{
  class?: HTMLAttributes["class"];
  /** What the grid holds. */
  ariaLabel?: string;
  columns: GridColumn[];
  rows?: GridRow[];
  defaultRows?: GridRow[];
  /** Adds a button under the last row. Return the new row. */
  onAddRow?: () => GridRow;
  labels?: Partial<typeof LABELS>;
}>();
const emit = defineEmits<{
  "update:rows": [rows: GridRow[]];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const rows = useControlled(
  () => rowsProp,
  defaultRows,
  (next) => emit("update:rows", next),
);
const active = shallowRef<Cell>({ row: 0, column: 0 });
/** The text in the cell that is being edited. */
const draft = ref<string | null>(null);
const said = ref("");
let past: GridRow[][] = [];
const table = useTemplateRef<HTMLTableElement>("table");
/** The focus follows the active cell, but only once people are in the grid. */
let follow = false;

const at = computed<Cell>(() => ({
  row: Math.min(active.value.row, rows.value.length - 1),
  column: Math.min(active.value.column, columns.length - 1),
}));
const editing = computed(() => draft.value !== null);
watch(
  [at, editing],
  () => {
    if (!follow || editing.value) return;
    table.value?.querySelector<HTMLElement>(`[data-cell="${at.value.row}-${at.value.column}"]`)?.focus();
  },
  { flush: "post" },
);

const save = (next: GridRow[]) => {
  past = [...past.slice(-49), rows.value];
  rows.value = next;
};
const set = (cell: Cell, value: GridValue) => {
  const column = columns[cell.column]!;
  if (column.readOnly || rows.value[cell.row]![column.key] === value) return;
  save(rows.value.map((row, i) => (i === cell.row ? { ...row, [column.key]: value } : row)));
};
const go = (row: number, column: number) => {
  follow = true;
  active.value = { row: Math.min(rows.value.length - 1, Math.max(0, row)), column: Math.min(columns.length - 1, Math.max(0, column)) };
};
const edit = (cell: Cell, text?: string) => {
  const column = columns[cell.column]!;
  if (column.readOnly) return;
  const value = rows.value[cell.row]![column.key];
  if (column.type === "checkbox") set(cell, value !== true);
  else draft.value = text ?? String(value ?? "");
};
/** Saves what was typed; text that is no number or no option is dropped. */
const commit = (text = draft.value) => {
  if (text === null) return;
  const value = parse(columns[at.value.column]!, text);
  draft.value = null;
  if (value !== undefined) set(at.value, value);
};

const onKeyDown = (event: KeyboardEvent) => {
  if (event.isComposing) return;
  const { key, shiftKey } = event;
  const command = event.ctrlKey || event.metaKey;
  if (editing.value) {
    if (key === "Enter") {
      commit();
      go(at.value.row + (shiftKey ? -1 : 1), at.value.column);
    } else if (key === "Tab") {
      commit();
      go(at.value.row, at.value.column + (shiftKey ? -1 : 1));
    } else if (key === "Escape") draft.value = null;
    else return;
    event.preventDefault();
    return;
  }
  if (command && key.toLowerCase() === "z") {
    const last = past.pop();
    if (!last) return;
    rows.value = last;
    said.value = l.value.undone;
  } else if (command && key === "Home") go(0, 0);
  else if (command && key === "End") go(rows.value.length - 1, columns.length - 1);
  else if (command || event.altKey) return;
  else if (key === "ArrowDown") go(at.value.row + 1, at.value.column);
  else if (key === "ArrowUp") go(at.value.row - 1, at.value.column);
  else if (key === "ArrowRight") go(at.value.row, at.value.column + 1);
  else if (key === "ArrowLeft") go(at.value.row, at.value.column - 1);
  else if (key === "Home") go(at.value.row, 0);
  else if (key === "End") go(at.value.row, columns.length - 1);
  else if (key === "PageDown") go(at.value.row + 10, at.value.column);
  else if (key === "PageUp") go(at.value.row - 10, at.value.column);
  else if (key === "Enter" || key === "F2") edit(at.value);
  else if (key === "Delete" || key === "Backspace")
    set(at.value, columns[at.value.column]!.type === "checkbox" ? false : columns[at.value.column]!.type === "number" ? null : "");
  else if (key === " " && columns[at.value.column]!.type === "checkbox") edit(at.value);
  // A list of options opens instead of taking the letter.
  else if (key.length === 1 && columns[at.value.column]!.type !== "checkbox")
    edit(at.value, columns[at.value.column]!.type === "select" ? undefined : key);
  else return;
  event.preventDefault();
};
const onCopy = (event: ClipboardEvent) => {
  if (editing.value || rows.value.length === 0) return;
  event.clipboardData?.setData("text/plain", String(rows.value[at.value.row]![columns[at.value.column]!.key] ?? ""));
  event.preventDefault();
};
/** Cells from a spreadsheet: tabs between columns, a new line for each row. */
const onPaste = (event: ClipboardEvent) => {
  if (editing.value) return;
  event.preventDefault();
  const lines = (event.clipboardData?.getData("text/plain") ?? "")
    .replace(/\r?\n$/, "")
    .split(/\r?\n/)
    .map((line) => line.split("\t"));
  save(
    rows.value.map((row, r) => {
      const cells = lines[r - at.value.row];
      if (!cells) return row;
      const next = { ...row };
      cells.forEach((text, c) => {
        const column = columns[at.value.column + c]!;
        const value = column && !column.readOnly ? parse(column, text) : undefined;
        if (value !== undefined) next[column.key] = value;
      });
      return next;
    }),
  );
};

function onButtonClick() {
  if (!onAddRow) return;
  const row = rows.value.length;
  save([...rows.value, onAddRow()]);
  follow = true;
  active.value = { row, column: 0 };
}
</script>

<template>
  <div data-slot="editable-grid" :class="cn('w-full overflow-hidden rounded-lg border border-line bg-bg text-left', className)">
    <div class="overflow-x-auto">
      <table
        ref="table"
        role="grid"
        :aria-label="ariaLabel"
        :aria-rowcount="rows.length + 1"
        @keydown="onKeyDown"
        @copy="onCopy"
        @paste="onPaste"
        class="w-full table-fixed border-separate border-spacing-0 text-small text-fg"
        :style="{ minWidth: `${columns.reduce((sum, column) => sum + (column.width ?? 140), 44)}px` }"
      >
        <thead>
          <tr class="bg-surface">
            <td class="h-9 w-11 border-b border-line"></td>
            <th
              v-for="column in columns"
              :key="column.key"
              scope="col"
              :style="{ width: column.width === undefined ? undefined : `${column.width}px` }"
              :class="
                cn(
                  'h-9 truncate border-b border-l border-line px-3 text-caption font-medium text-fg-muted',
                  column.type === 'number' ? 'text-right' : 'text-left',
                )
              "
            >
              {{ column.header }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, r) in rows" :key="row.id">
            <th
              scope="row"
              :aria-label="fill(l.row, { row: r + 1 })"
              :class="
                cn(
                  'h-9 border-line bg-surface text-center text-caption font-regular text-fg-muted tabular-nums',
                  r < rows.length - 1 && 'border-b',
                )
              "
            >
              {{ r + 1 }}
            </th>
            <td
              v-for="(column, c) in columns"
              :key="column.key"
              role="gridcell"
              :data-cell="`${r}-${c}`"
              :tabindex="r === at.row && c === at.column && !(r === at.row && c === at.column && editing) ? 0 : -1"
              :aria-selected="r === at.row && c === at.column"
              :aria-readonly="column.readOnly || undefined"
              :aria-invalid="column.validate?.(row[column.key] ?? null, row) ? true : undefined"
              :title="column.validate?.(row[column.key] ?? null, row)"
              @focusin="
                () => {
                  follow = true;
                  if (!(r === at.row && c === at.column)) active = { row: r, column: c };
                }
              "
              @click="r === at.row && c === at.column && column.type === 'checkbox' && edit({ row: r, column: c })"
              @dblclick="column.type !== 'checkbox' && !(r === at.row && c === at.column && editing) && edit({ row: r, column: c })"
              :class="
                cn(
                  'relative h-9 border-l border-line px-3 outline-none focus:z-10 focus:shadow-[inset_0_0_0_2px_var(--color-link)]',
                  r < rows.length - 1 && 'border-b',
                  column.type === 'number' && 'text-right tabular-nums',
                  column.readOnly ? 'bg-surface text-fg-muted' : 'cursor-cell',
                  column.validate?.(row[column.key] ?? null, row) && 'bg-danger-subtle text-danger',
                )
              "
            >
              <span v-if="column.type === 'checkbox'" class="flex justify-center">
                <span
                  aria-hidden="true"
                  :data-state="(row[column.key] ?? null) === true ? 'checked' : 'unchecked'"
                  :class="checkboxVariants({ size: 'sm' })"
                >
                  <CheckStrokeIcon v-if="(row[column.key] ?? null) === true" />
                </span>
                <span class="sr-only">{{ (row[column.key] ?? null) === true ? l.yes : l.no }}</span>
              </span>
              <span v-else class="block truncate">
                {{
                  column.format && (row[column.key] ?? null) !== null && (row[column.key] ?? null) !== ""
                    ? column.format(row[column.key] ?? null)
                    : String(row[column.key] ?? "")
                }}
              </span>
              <span v-if="column.validate?.(row[column.key] ?? null, row)" class="sr-only">
                , {{ column.validate?.(row[column.key] ?? null, row) }}
              </span>
              <CellEditor
                v-if="r === at.row && c === at.column && editing"
                :column="column"
                :value="draft ?? ''"
                @change="draft = $event"
                @commit="commit"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <button
      v-if="onAddRow"
      type="button"
      @click="onButtonClick"
      class="flex h-9 w-full cursor-pointer items-center gap-2 border-t border-line px-3.5 text-small text-fg-muted -outline-offset-2 transition-colors hover:bg-muted hover:text-fg"
    >
      <PlusStrokeIcon aria-hidden="true" class="size-4" />
      {{ l.add }}
    </button>
    <span role="status" class="sr-only">{{ said }}</span>
  </div>
</template>
