<script lang="ts" generics="Row">
  import { ArrowDownStrokeIcon, ArrowUpStrokeIcon, CaretUpDownStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import Render from "@/lib/Render.svelte";
  import { Button } from "../button";
  import { Checkbox } from "../checkbox";
  import { Input } from "../input";
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../table";
  import type { DataTableProps, Sort } from "./data-table";

  /**
   * Figma `Web / Data Table`: a Table with a toolbar (small Input, Secondary buttons), row checkboxes, sortable
   * headers and a footer with the selection count and Previous / Next.
   */
  let { columns, rows, getRowId, searchText, pageSize = 10, labels, toolbar, class: className }: DataTableProps<Row> = $props();

  let query = $state("");
  let sort = $state.raw<Sort>(null);
  let selected = $state.raw<Set<string>>(new Set());
  let page = $state(0);
  const visible = $derived.by(() => {
    const q = query.trim().toLowerCase();
    let out = q && searchText ? rows.filter((row) => searchText(row).toLowerCase().includes(q)) : rows;
    const by = sort;
    const column = by && columns.find((c) => c.key === by.key);
    if (by && column?.sortValue) {
      const value = column.sortValue;
      out = [...out].sort((a, b) => {
        const va = value(a);
        const vb = value(b);
        const order = typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb));
        return by.dir === "ascending" ? order : -order;
      });
    }
    return out;
  });
  const pages = $derived(Math.max(1, Math.ceil(visible.length / pageSize)));
  const current = $derived(Math.min(page, pages - 1));
  const pageRows = $derived(visible.slice(current * pageSize, current * pageSize + pageSize));
  const pageIds = $derived(pageRows.map(getRowId));
  const allOnPage = $derived(pageIds.length > 0 && pageIds.every((id) => selected.has(id)));
  const someOnPage = $derived(pageIds.some((id) => selected.has(id)));
  const toggle = (id: string, on: boolean) =>
    (selected = ((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    })(selected));
  const toggleSort = (key: string) =>
    (sort = sort?.key !== key ? { key, dir: "ascending" } : sort.dir === "ascending" ? { key, dir: "descending" } : null);
</script>

<div data-slot="data-table" class={cn("flex w-full flex-col gap-3", className)}>
  <div class="flex items-center gap-2">
    <Input
      size="sm"
      type="search"
      aria-label={labels.search}
      placeholder={labels.search}
      value={query}
      oninput={(event) => {
        query = event.currentTarget.value;
        page = 0;
      }}
      class="min-w-0 flex-1"
    >
      {#snippet leadingIcon()}
        <MagnifyingStrokeIcon />
      {/snippet}
    </Input>
    <Render node={toolbar} />
  </div>
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead class="w-4 pr-0">
          <Checkbox
            size="sm"
            aria-label={labels.selectAll}
            checked={allOnPage ? true : someOnPage ? "indeterminate" : false}
            onCheckedChange={(on) => pageIds.forEach((id) => toggle(id, on === true))}
          />
        </TableHead>
        {#each columns as column (column.key)}
          {@const active = sort?.key === column.key ? sort.dir : undefined}
          {@const SortIcon =
            active === "ascending" ? ArrowUpStrokeIcon : active === "descending" ? ArrowDownStrokeIcon : CaretUpDownStrokeIcon}
          <TableHead
            aria-sort={column.sortValue ? (active ?? "none") : undefined}
            class={cn(column.align === "end" && "text-right", column.class)}
          >
            {#if column.sortValue}
              <button
                type="button"
                onclick={() => toggleSort(column.key)}
                class={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-sm transition-colors hover:text-fg",
                  active && "text-fg",
                )}
              >
                {column.header}
                <SortIcon aria-hidden="true" class="size-3.5" />
              </button>
            {:else}
              {column.header}
            {/if}
          </TableHead>
        {/each}
      </TableRow>
    </TableHeader>
    <TableBody>
      {#if pageRows.length === 0}
        <TableRow>
          <TableCell colspan={columns.length + 1} class="text-center text-fg-muted">
            {labels.empty}
          </TableCell>
        </TableRow>
      {:else}
        {#each pageRows as row (getRowId(row))}
          {@const id = getRowId(row)}
          {@const isSelected = selected.has(id)}
          <TableRow data-state={isSelected ? "selected" : undefined}>
            <TableCell class="w-4 pr-0">
              <Checkbox
                size="sm"
                aria-label={labels.selectRow(id)}
                checked={isSelected}
                onCheckedChange={(on) => toggle(id, on === true)}
              />
            </TableCell>
            {#each columns as column (column.key)}
              <TableCell class={cn(column.align === "end" && "text-right", column.class)}>
                {@render column.cell(row)}
              </TableCell>
            {/each}
          </TableRow>
        {/each}
      {/if}
    </TableBody>
  </Table>
  <div class="flex flex-wrap items-center justify-between gap-2">
    <p role="status" class="text-caption text-fg-muted">{labels.selected(selected.size, rows.length)}</p>
    <div class="flex items-center gap-2">
      <Button variant="secondary" size="sm" disabled={current === 0} onclick={() => (page = current - 1)}>
        {labels.previous}
      </Button>
      <Button variant="secondary" size="sm" disabled={current >= pages - 1} onclick={() => (page = current + 1)}>
        {labels.next}
      </Button>
    </div>
  </div>
</div>
