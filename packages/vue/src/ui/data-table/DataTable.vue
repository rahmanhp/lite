<script setup lang="ts" generic="Row">
import { ArrowDownStrokeIcon, ArrowUpStrokeIcon, CaretUpDownStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, shallowRef } from "vue";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { Checkbox } from "../checkbox";
import { Input } from "../input";
import { RenderNode } from "../render-node";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../table";
import type { DataTableColumn, DataTableLabels, Sort } from "./data-table";

/**
 * Figma `Web / Data Table`: a Table with a toolbar (small Input, Secondary buttons), row checkboxes, sortable
 * headers and a footer with the selection count and Previous / Next.
 */

const {
  columns,
  rows,
  getRowId,
  searchText,
  pageSize = 10,
  labels,
  toolbar,
  class: className,
} = defineProps<{
  columns: DataTableColumn<Row>[];
  rows: Row[];
  getRowId: (row: Row) => string;
  /** Text the search field matches against (case-insensitive). */
  searchText?: (row: Row) => string;
  pageSize?: number;
  labels: DataTableLabels;
  /** Extra controls next to the search field, such as a filter button. */
  toolbar?: string;
  class?: HTMLAttributes["class"];
}>();

const query = ref("");
const sort = shallowRef<Sort>(null);
const selected = shallowRef<Set<string>>(new Set());
const page = ref(0);

const visible = computed(() => {
  const q = query.value.trim().toLowerCase();
  let out = q && searchText ? rows.filter((row) => searchText(row).toLowerCase().includes(q)) : rows;
  const by = sort.value;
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

const pages = computed(() => Math.max(1, Math.ceil(visible.value.length / pageSize)));
const current = computed(() => Math.min(page.value, pages.value - 1));
const pageRows = computed(() => visible.value.slice(current.value * pageSize, current.value * pageSize + pageSize));
const pageIds = computed(() => pageRows.value.map(getRowId));
const allOnPage = computed(() => pageIds.value.length > 0 && pageIds.value.every((id) => selected.value.has(id)));
const someOnPage = computed(() => pageIds.value.some((id) => selected.value.has(id)));

const toggle = (ids: string[], on: boolean) => {
  const next = new Set(selected.value);
  for (const id of ids) {
    if (on) next.add(id);
    else next.delete(id);
  }
  selected.value = next;
};

const toggleSort = (key: string) =>
  (sort.value = sort.value?.key !== key ? { key, dir: "ascending" } : sort.value.dir === "ascending" ? { key, dir: "descending" } : null);

const dirOf = (key: string) => (sort.value?.key === key ? sort.value.dir : undefined);

function onInputInput(event: Event) {
  query.value = (event.target as HTMLInputElement).value;
  page.value = 0;
}
</script>

<template>
  <div data-slot="data-table" :class="cn('flex w-full flex-col gap-3', className)">
    <div class="flex items-center gap-2">
      <Input
        size="sm"
        type="search"
        :aria-label="labels.search"
        :placeholder="labels.search"
        :value="query"
        @input="onInputInput"
        class="min-w-0 flex-1"
      >
        <template #leadingIcon><MagnifyingStrokeIcon /></template>
      </Input>
      <slot name="toolbar">{{ toolbar }}</slot>
    </div>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead class="w-4 pr-0">
            <Checkbox
              size="sm"
              :aria-label="labels.selectAll"
              :model-value="allOnPage ? true : someOnPage ? 'indeterminate' : false"
              @update:model-value="toggle(pageIds, $event === true)"
            />
          </TableHead>
          <TableHead
            v-for="column in columns"
            :key="column.key"
            :aria-sort="column.sortValue ? (dirOf(column.key) ?? 'none') : undefined"
            :class="cn(column.align === 'end' && 'text-right', column.className)"
          >
            <button
              v-if="column.sortValue"
              type="button"
              @click="toggleSort(column.key)"
              :class="
                cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-sm transition-colors hover:text-fg',
                  dirOf(column.key) && 'text-fg',
                )
              "
            >
              {{ column.header }}
              <component
                :is="
                  dirOf(column.key) === 'ascending'
                    ? ArrowUpStrokeIcon
                    : dirOf(column.key) === 'descending'
                      ? ArrowDownStrokeIcon
                      : CaretUpDownStrokeIcon
                "
                aria-hidden="true"
                class="size-3.5"
              />
            </button>
            <template v-else>{{ column.header }}</template>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-if="pageRows.length === 0">
          <TableCell :colspan="columns.length + 1" class="text-center text-fg-muted">{{ labels.empty }}</TableCell>
        </TableRow>
        <template v-else>
          <TableRow v-for="row in pageRows" :key="getRowId(row)" :data-state="selected.has(getRowId(row)) ? 'selected' : undefined">
            <TableCell class="w-4 pr-0">
              <Checkbox
                size="sm"
                :aria-label="labels.selectRow(getRowId(row))"
                :model-value="selected.has(getRowId(row))"
                @update:model-value="toggle([getRowId(row)], $event === true)"
              />
            </TableCell>
            <TableCell v-for="column in columns" :key="column.key" :class="cn(column.align === 'end' && 'text-right', column.className)">
              <RenderNode :node="column.cell(row)" />
            </TableCell>
          </TableRow>
        </template>
      </TableBody>
    </Table>
    <div class="flex flex-wrap items-center justify-between gap-2">
      <p role="status" class="text-caption text-fg-muted">{{ labels.selected(selected.size, rows.length) }}</p>
      <div class="flex items-center gap-2">
        <Button variant="secondary" size="sm" :disabled="current === 0" @click="page = current - 1">{{ labels.previous }}</Button>
        <Button variant="secondary" size="sm" :disabled="current >= pages - 1" @click="page = current + 1">{{ labels.next }}</Button>
      </div>
    </div>
  </div>
</template>
