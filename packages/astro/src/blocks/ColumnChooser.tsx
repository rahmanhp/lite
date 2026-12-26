/** @jsxImportSource preact */
import { columnsStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Badge } from "@/components/ui/badge/preact";
import { Button } from "@/components/ui/button/preact";
import { Checkbox } from "@/components/ui/checkbox/preact";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover/preact";
import { SortableList } from "@/components/ui/sortable-list/preact";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table/preact";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";

const ColumnsStrokeIcon = createIcon(columnsStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  title: "Projects",
  button: "Columns",
  shown: (count: number, total: number) => `${count} of ${total} shown`,
  hint: "Tick what you want to see and drag it into your order.",
  reset: "Reset",
  /** The first column names the row, so it always stays. */
  first: { id: "name", label: "Project" },
  columns: [
    { id: "owner", label: "Owner" },
    { id: "state", label: "State" },
    { id: "due", label: "Due" },
    { id: "budget", label: "Budget", number: true },
    { id: "updated", label: "Last change" },
  ],
  start: ["owner", "state", "due"],
  rows: [
    { name: "Website refresh", owner: "Dina Kusuma", state: "On track", due: "16 Jan", budget: "$18,000", updated: "Today" },
    { name: "Spring campaign", owner: "Bima Surya", state: "At risk", due: "2 Mar", budget: "$9,500", updated: "Yesterday" },
    { name: "New billing", owner: "Nadia Lestari", state: "On track", due: "30 Mar", budget: "$32,000", updated: "Monday" },
    { name: "Help center", owner: "Raka Putra", state: "Paused", due: "None", budget: "$4,200", updated: "3 Dec" },
  ] as Record<string, string>[],
};
/** A table that shows only what people need: they pick the columns and put them in their own order. */
export function ColumnChooser() {
  const [columns, setColumns] = useState(content.columns);
  const [shown, setShown] = useState(content.start);
  const visible = columns.filter((column) => shown.includes(column.id));
  return (
    <div className="flex w-full max-w-240 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-h4 font-semibold">{content.title}</h2>
        <Popover>
          <PopoverTrigger asChild>
            <Button size="sm" variant="secondary">
              <ColumnsStrokeIcon aria-hidden="true" />
              {content.button}
              <Badge variant="secondary">{visible.length + 1}</Badge>
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" aria-label={content.button} className="flex w-80 flex-col gap-3">
            <p className="text-caption text-fg-muted">{content.hint}</p>
            <SortableList
              aria-label={content.button}
              items={columns}
              onItemsChange={setColumns}
              renderItem={(column) => (
                <label className="flex cursor-pointer items-center gap-2.5 text-small">
                  <Checkbox checked={shown.includes(column.id)} onCheckedChange={(on) => setShown(on ? [...shown, column.id] : shown.filter((id) => id !== column.id))} />
                  {column.label}
                </label>
              )}
            />
            <div className="flex items-center justify-between gap-2">
              <span role="status" className="text-caption text-fg-muted">
                {content.shown(visible.length + 1, columns.length + 1)}
              </span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setColumns(content.columns);
                  setShown(content.start);
                }}
              >
                {content.reset}
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
      <div role="region" aria-label={content.title} tabIndex={0} className="overflow-x-auto rounded-md border border-line">
        <Table containerClassName="overflow-visible border-0">
          <TableHeader>
            <TableRow>
              <TableHead>{content.first.label}</TableHead>
              {visible.map((column) => (
                <TableHead key={column.id} className={cn(column.number && "text-right")}>
                  {column.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {content.rows.map((row) => (
              <TableRow key={row.name}>
                <TableCell className="font-medium whitespace-nowrap">{row.name}</TableCell>
                {visible.map((column) => (
                  <TableCell key={column.id} className={cn("whitespace-nowrap text-fg-muted", column.number && "text-right tabular-nums")}>
                    {row[column.id]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
