"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { DataTable } from "@/components/ui/data-table";
import { FileUpload, FileUploadItem } from "@/components/ui/file-upload";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Toast,
  ToastAction,
  ToastBody,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast";

/** A working Dropdown Menu for docs previews (Elevation/md). Items are `[label, shortcut]` pairs from the MDX. */
export function MenuDemo({ label, items }: { label: string; items: [string, string?][] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">{label}</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {items.map(([item, shortcut]) => (
          <DropdownMenuItem key={item}>
            {item}
            {shortcut && <DropdownMenuShortcut>{shortcut}</DropdownMenuShortcut>}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** A button that shows a real Toast (Elevation/lg) with an action, for docs previews. */
export function ToastDemo({
  button,
  title,
  text,
  action,
  actionAlt,
  close,
  tone,
  region,
}: {
  button: string;
  title: string;
  text: string;
  action?: string;
  actionAlt?: string;
  close: string;
  tone?: "default" | "success" | "danger";
  /** The name of the toast region, read by screen readers. */
  region?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <ToastProvider label={region}>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {button}
      </Button>
      <Toast open={open} onOpenChange={setOpen} tone={tone}>
        <ToastBody>
          <ToastTitle>{title}</ToastTitle>
          <ToastDescription>{text}</ToastDescription>
        </ToastBody>
        {action && <ToastAction altText={actionAlt ?? action}>{action}</ToastAction>}
        <ToastClose aria-label={close} />
      </Toast>
      <ToastViewport />
    </ToastProvider>
  );
}

type DemoRow = Record<string, string | number>;
type DemoColumn = {
  key: string;
  header: string;
  align?: "start" | "end";
  sortable?: boolean;
  /** Show the cell as a Badge, with the badge variant for each value. */
  badges?: Record<string, "default" | "secondary" | "outline" | "success" | "warning" | "danger">;
  /** Format a number as US dollars. */
  money?: boolean;
};
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/**
 * A working Data Table for docs pages. The MDX passes plain data; this turns it into the columns and labels the
 * component takes as functions. `selected` reads like "{count} of {total} selected".
 */
export function DataTableDemo({
  columns,
  rows,
  idKey,
  pageSize,
  labels,
  className,
}: {
  columns: DemoColumn[];
  rows: DemoRow[];
  idKey: string;
  pageSize?: number;
  labels: { search: string; selectAll: string; selectRow: string; selected: string; previous: string; next: string; empty: string };
  className?: string;
}) {
  return (
    <DataTable<DemoRow>
      className={className}
      rows={rows}
      pageSize={pageSize}
      getRowId={(row) => String(row[idKey])}
      searchText={(row) => Object.values(row).join(" ")}
      columns={columns.map((column) => ({
        key: column.key,
        header: column.header,
        align: column.align,
        sortValue: column.sortable ? (row) => row[column.key] : undefined,
        cell: (row) => {
          const value = row[column.key];
          if (column.badges) return <Badge variant={column.badges[String(value)]}>{value}</Badge>;
          if (column.money && typeof value === "number") return money.format(value);
          return value;
        },
      }))}
      labels={{
        search: labels.search,
        selectAll: labels.selectAll,
        selectRow: (id) => `${labels.selectRow} ${id}`,
        selected: (count, total) => labels.selected.replace("{count}", String(count)).replace("{total}", String(total)),
        previous: labels.previous,
        next: labels.next,
        empty: labels.empty,
      }}
    />
  );
}

/** A working File Upload for docs pages: picked files join the list, and each one can be removed. */
export function FileUploadDemo({
  id,
  label,
  title,
  hint,
  remove,
  files = [],
  disabled,
}: {
  id: string;
  label: string;
  title: string;
  hint?: string;
  remove: string;
  files?: { name: string; detail?: string; progress?: number }[];
  disabled?: boolean;
}) {
  const [list, setList] = useState(files);
  return (
    <div className="flex w-full max-w-100 flex-col gap-1.5">
      <label htmlFor={id} className="text-small font-medium text-fg">
        {label}
      </label>
      <FileUpload
        id={id}
        multiple
        title={title}
        hint={hint}
        disabled={disabled}
        onFiles={(picked) => setList((prev) => [...prev, ...picked.map((file) => ({ name: file.name }))])}
      >
        {list.map((file, i) => (
          <FileUploadItem
            key={`${file.name}-${i}`}
            name={file.name}
            detail={file.detail}
            progress={file.progress}
            removeLabel={`${remove} ${file.name}`}
            onRemove={() => setList((prev) => prev.filter((_, j) => j !== i))}
          />
        ))}
      </FileUpload>
    </div>
  );
}

/** A working Calendar for docs pages, one day or a range, on a fixed month so the page never shifts. */
export function CalendarDemo({ mode = "single", month }: { mode?: "single" | "range"; month: string }) {
  const start = new Date(`${month}T00:00:00`);
  const [day, setDay] = useState<Date | undefined>(new Date(start.getFullYear(), start.getMonth(), 12));
  const [range, setRange] = useState<{ from: Date | undefined; to?: Date } | undefined>({
    from: new Date(start.getFullYear(), start.getMonth(), 9),
    to: new Date(start.getFullYear(), start.getMonth(), 13),
  });
  const className = "rounded-lg border border-line bg-bg p-3";
  return mode === "range" ? (
    <Calendar mode="range" selected={range} onSelect={setRange} defaultMonth={start} className={className} />
  ) : (
    <Calendar mode="single" selected={day} onSelect={setDay} defaultMonth={start} className={className} />
  );
}
