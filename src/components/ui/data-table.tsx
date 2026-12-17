"use client";

import { ArrowDownStrokeIcon, ArrowUpStrokeIcon, CaretUpDownStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-react";
import { useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { Input } from "./input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

export type DataTableColumn<Row> = {
  key: string;
  header: string;
  cell: (row: Row) => ReactNode;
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
  toolbar?: ReactNode;
  className?: string;
};

type Sort = { key: string; dir: "ascending" | "descending" } | null;

/**
 * Figma `Web / Data Table`: a Table with a toolbar (small Input, Secondary buttons), row checkboxes, sortable
 * headers and a footer with the selection count and Previous / Next.
 */
export function DataTable<Row>({
  columns,
  rows,
  getRowId,
  searchText,
  pageSize = 10,
  labels,
  toolbar,
  className,
}: DataTableProps<Row>) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(0);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = q && searchText ? rows.filter((row) => searchText(row).toLowerCase().includes(q)) : rows;
    const column = sort && columns.find((c) => c.key === sort.key);
    if (sort && column?.sortValue) {
      const value = column.sortValue;
      out = [...out].sort((a, b) => {
        const va = value(a);
        const vb = value(b);
        const order = typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb));
        return sort.dir === "ascending" ? order : -order;
      });
    }
    return out;
  }, [rows, query, searchText, sort, columns]);

  const pages = Math.max(1, Math.ceil(visible.length / pageSize));
  const current = Math.min(page, pages - 1);
  const pageRows = visible.slice(current * pageSize, current * pageSize + pageSize);
  const pageIds = pageRows.map(getRowId);
  const allOnPage = pageIds.length > 0 && pageIds.every((id) => selected.has(id));
  const someOnPage = pageIds.some((id) => selected.has(id));

  const toggle = (id: string, on: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const toggleSort = (key: string) =>
    setSort((prev) =>
      prev?.key !== key ? { key, dir: "ascending" } : prev.dir === "ascending" ? { key, dir: "descending" } : null,
    );

  return (
    <div data-slot="data-table" className={cn("flex w-full flex-col gap-3", className)}>
      <div className="flex items-center gap-2">
        <Input
          size="sm"
          type="search"
          aria-label={labels.search}
          placeholder={labels.search}
          leadingIcon={<MagnifyingStrokeIcon />}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(0);
          }}
          className="min-w-0 flex-1"
        />
        {toolbar}
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-4 pr-0">
              <Checkbox
                size="sm"
                aria-label={labels.selectAll}
                checked={allOnPage ? true : someOnPage ? "indeterminate" : false}
                onCheckedChange={(on) => pageIds.forEach((id) => toggle(id, on === true))}
              />
            </TableHead>
            {columns.map((column) => {
              const active = sort?.key === column.key ? sort.dir : undefined;
              const SortIcon = active === "ascending" ? ArrowUpStrokeIcon : active === "descending" ? ArrowDownStrokeIcon : CaretUpDownStrokeIcon;
              return (
                <TableHead
                  key={column.key}
                  aria-sort={column.sortValue ? (active ?? "none") : undefined}
                  className={cn(column.align === "end" && "text-right", column.className)}
                >
                  {column.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(column.key)}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1.5 rounded-sm transition-colors hover:text-fg",
                        active && "text-fg",
                      )}
                    >
                      {column.header}
                      <SortIcon aria-hidden="true" className="size-3.5" />
                    </button>
                  ) : (
                    column.header
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {pageRows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length + 1} className="text-center text-fg-muted">
                {labels.empty}
              </TableCell>
            </TableRow>
          ) : (
            pageRows.map((row) => {
              const id = getRowId(row);
              const isSelected = selected.has(id);
              return (
                <TableRow key={id} data-state={isSelected ? "selected" : undefined}>
                  <TableCell className="w-4 pr-0">
                    <Checkbox
                      size="sm"
                      aria-label={labels.selectRow(id)}
                      checked={isSelected}
                      onCheckedChange={(on) => toggle(id, on === true)}
                    />
                  </TableCell>
                  {columns.map((column) => (
                    <TableCell key={column.key} className={cn(column.align === "end" && "text-right", column.className)}>
                      {column.cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-caption text-fg-muted">
          {labels.selected(selected.size, rows.length)}
        </p>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" disabled={current === 0} onClick={() => setPage(current - 1)}>
            {labels.previous}
          </Button>
          <Button variant="secondary" size="sm" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
            {labels.next}
          </Button>
        </div>
      </div>
    </div>
  );
}
