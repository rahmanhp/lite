<script lang="ts">
  import { CheckStrokeIcon, PlusStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import { checkboxVariants } from "../checkbox";
  import { fill } from "../input-utils";
  import CellEditor from "./CellEditor.svelte";
  import { type Cell, type EditableGridProps, type GridRow, type GridValue, LABELS, parse } from "./editable-grid";

  /**
   * A table people type in, like a spreadsheet. The arrow keys go from cell to cell, typing or Enter changes one, and copy,
   * paste and undo work as they expect.
   */
  let {
    columns,
    defaultRows = [],
    onRowsChange,
    onAddRow,
    labels,
    class: className,
    rows = $bindable(defaultRows),
    ...rest
  }: EditableGridProps = $props();

  const l = $derived({ ...LABELS, ...labels });
  const setRows = (next: GridRow[]) => {
    rows = next;
    onRowsChange?.(next);
  };
  let active = $state.raw<Cell>({ row: 0, column: 0 });
  /** The text in the cell that is being edited. */
  let draft = $state<string | null>(null);
  let said = $state("");
  let past: GridRow[][] = [];
  let table = $state<HTMLTableElement | null>(null);
  /** The focus follows the active cell, but only once people are in the grid. */
  let follow = false;
  const at: Cell = $derived({ row: Math.min(active.row, rows.length - 1), column: Math.min(active.column, columns.length - 1) });
  const editing = $derived(draft !== null);
  const cell = $derived(`${at.row}-${at.column}`);
  $effect(() => {
    // Read before `follow`, which is no state: an effect only follows what it reads.
    const [target, busy] = [cell, editing];
    if (follow && !busy) table?.querySelector<HTMLElement>(`[data-cell="${target}"]`)?.focus();
  });
  const save = (next: GridRow[]) => {
    past = [...past.slice(-49), rows];
    setRows(next);
  };
  const set = (cell: Cell, value: GridValue) => {
    const column = columns[cell.column];
    if (column.readOnly || rows[cell.row][column.key] === value) return;
    save(rows.map((row, i) => (i === cell.row ? { ...row, [column.key]: value } : row)));
  };
  const go = (row: number, column: number) => {
    follow = true;
    active = { row: Math.min(rows.length - 1, Math.max(0, row)), column: Math.min(columns.length - 1, Math.max(0, column)) };
  };
  const edit = (cell: Cell, text?: string) => {
    const column = columns[cell.column];
    if (column.readOnly) return;
    const value = rows[cell.row][column.key];
    if (column.type === "checkbox") set(cell, value !== true);
    else draft = text ?? String(value ?? "");
  };
  /** Saves what was typed; text that is no number or no option is dropped. */
  const commit = (text = draft) => {
    if (text === null) return;
    const value = parse(columns[at.column], text);
    draft = null;
    if (value !== undefined) set(at, value);
  };
  const onKeyDown = (event: KeyboardEvent & { currentTarget: HTMLTableElement }) => {
    if (event.isComposing) return;
    const { key, shiftKey } = event;
    const command = event.ctrlKey || event.metaKey;
    if (editing) {
      if (key === "Enter") {
        commit();
        go(at.row + (shiftKey ? -1 : 1), at.column);
      } else if (key === "Tab") {
        commit();
        go(at.row, at.column + (shiftKey ? -1 : 1));
      } else if (key === "Escape") draft = null;
      else return;
      event.preventDefault();
      return;
    }
    if (command && key.toLowerCase() === "z") {
      const last = past.pop();
      if (!last) return;
      setRows(last);
      said = l.undone;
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
    else if (key === "Delete" || key === "Backspace")
      set(at, columns[at.column].type === "checkbox" ? false : columns[at.column].type === "number" ? null : "");
    else if (key === " " && columns[at.column].type === "checkbox") edit(at);
    // A list of options opens instead of taking the letter.
    else if (key.length === 1 && columns[at.column].type !== "checkbox") edit(at, columns[at.column].type === "select" ? undefined : key);
    else return;
    event.preventDefault();
  };
  const onCopy = (event: ClipboardEvent) => {
    if (editing || rows.length === 0) return;
    event.clipboardData?.setData("text/plain", String(rows[at.row][columns[at.column].key] ?? ""));
    event.preventDefault();
  };
  /** Cells from a spreadsheet: tabs between columns, a new line for each row. */
  const onPaste = (event: ClipboardEvent) => {
    if (editing) return;
    event.preventDefault();
    const lines = (event.clipboardData?.getData("text/plain") ?? "")
      .replace(/\r?\n$/, "")
      .split(/\r?\n/)
      .map((line) => line.split("\t"));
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
</script>

<div data-slot="editable-grid" class={cn("w-full overflow-hidden rounded-lg border border-line bg-bg text-left", className)}>
  <div class="overflow-x-auto">
    <table
      bind:this={table}
      role="grid"
      aria-label={rest["aria-label"]}
      aria-rowcount={rows.length + 1}
      onkeydown={onKeyDown}
      oncopy={onCopy}
      onpaste={onPaste}
      class="w-full table-fixed border-separate border-spacing-0 text-small text-fg"
      style:min-width={`${columns.reduce((sum, column) => sum + (column.width ?? 140), 44)}px`}
    >
      <thead>
        <tr class="bg-surface">
          <td class="h-9 w-11 border-b border-line"></td>
          {#each columns as column (column.key)}
            <th
              scope="col"
              style:width={column.width && `${column.width}px`}
              class={cn(
                "h-9 truncate border-b border-l border-line px-3 text-caption font-medium text-fg-muted",
                column.type === "number" ? "text-right" : "text-left",
              )}
            >
              {column.header}
            </th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#each rows as row, r (row.id)}
          <tr>
            <th
              scope="row"
              aria-label={fill(l.row, { row: r + 1 })}
              class={cn(
                "h-9 border-line bg-surface text-center text-caption font-regular text-fg-muted tabular-nums",
                r < rows.length - 1 && "border-b",
              )}
            >
              {r + 1}
            </th>
            {#each columns as column, c (column.key)}
              {@const on = r === at.row && c === at.column}
              {@const value = row[column.key] ?? null}
              {@const wrong = column.validate?.(value, row)}
              {@const text = column.format && value !== null && value !== "" ? column.format(value) : String(value ?? "")}
              <td
                role="gridcell"
                data-cell={`${r}-${c}`}
                tabindex={on && !(on && editing) ? 0 : -1}
                aria-selected={on}
                aria-readonly={column.readOnly || undefined}
                aria-invalid={wrong ? true : undefined}
                title={wrong}
                onfocusin={() => {
                  follow = true;
                  if (!on) active = { row: r, column: c };
                }}
                onclick={() => on && column.type === "checkbox" && edit({ row: r, column: c })}
                ondblclick={() => column.type !== "checkbox" && !(on && editing) && edit({ row: r, column: c })}
                class={cn(
                  "relative h-9 border-l border-line px-3 outline-none focus:z-10 focus:shadow-[inset_0_0_0_2px_var(--color-link)]",
                  r < rows.length - 1 && "border-b",
                  column.type === "number" && "text-right tabular-nums",
                  column.readOnly ? "bg-surface text-fg-muted" : "cursor-cell",
                  wrong && "bg-danger-subtle text-danger",
                )}
              >
                {#if column.type === "checkbox"}
                  <span class="flex justify-center">
                    <span aria-hidden="true" data-state={value === true ? "checked" : "unchecked"} class={checkboxVariants({ size: "sm" })}>
                      {#if value === true}
                        <CheckStrokeIcon />
                      {/if}
                    </span>
                    <span class="sr-only">{value === true ? l.yes : l.no}</span>
                  </span>
                {:else}
                  <span class="block truncate">{text}</span>
                {/if}{#if wrong}
                  <span class="sr-only">, {wrong}</span>
                {/if}{#if on && draft !== null}
                  <CellEditor {column} value={draft} onChange={(next) => (draft = next)} onCommit={commit} />
                {/if}
              </td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  {#if onAddRow}
    <button
      type="button"
      onclick={() => {
        save([...rows, onAddRow()]);
        follow = true;
        active = { row: rows.length, column: 0 };
      }}
      class="flex h-9 w-full cursor-pointer items-center gap-2 border-t border-line px-3.5 text-small text-fg-muted -outline-offset-2 transition-colors hover:bg-muted hover:text-fg"
    >
      <PlusStrokeIcon aria-hidden="true" class="size-4" />
      {l.add}
    </button>
  {/if}<span role="status" class="sr-only">{said}</span>
</div>
