/** @jsxImportSource preact */
import { useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import type { GridColumn, GridRow } from "@/components/ui/editable-grid/editable-grid";
import { EditableGrid } from "@/components/ui/editable-grid/preact";

/** Example content: replace it with your own. */
const content = {
  title: "Budget 2027",
  lead: "Press a cell and type. Tab goes to the next one.",
  grid: "Budget by team",
  total: "Together",
  saved: "Everything is saved",
  changed: (count: number) => (count === 1 ? "1 row changed" : `${count} rows changed`),
  discard: "Discard",
  save: "Save",
  low: "Use 0 or more",
  teams: ["Design", "Engineering", "Marketing", "Support"],
};
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const amount = { type: "number", width: 112, format: (value) => (typeof value === "number" ? money.format(value) : ""), validate: (value) => (Number(value) < 0 ? content.low : undefined) } satisfies Partial<GridColumn>;
const COLUMNS: GridColumn[] = [
  { key: "item", header: "Item", width: 168 },
  { key: "team", header: "Team", type: "select", options: content.teams, width: 136 },
  { key: "first", header: "Jan to Jun", ...amount },
  { key: "second", header: "Jul to Dec", ...amount },
  { key: "agreed", header: "Agreed", type: "checkbox", width: 88 },
];
const ROWS: GridRow[] = [
  { id: "tools", item: "Design tools", team: "Design", first: 2400, second: 2400, agreed: true },
  { id: "servers", item: "Servers", team: "Engineering", first: 9600, second: 11200, agreed: true },
  { id: "ads", item: "Ads", team: "Marketing", first: 7000, second: 4500, agreed: false },
  { id: "events", item: "Events", team: "Marketing", first: 3000, second: 8000, agreed: false },
  { id: "phones", item: "Phone line", team: "Support", first: 900, second: 900, agreed: true },
];
const sum = (rows: GridRow[], key: string) => rows.reduce((total, row) => total + (Number(row[key]) || 0), 0);
/** A small spreadsheet with totals. Changes wait in a bar at the bottom until people save or discard them. */
export function EditableSheet() {
  const [saved, setSaved] = useState(ROWS);
  const [rows, setRows] = useState(ROWS);
  const changes = rows.filter((row) => row !== saved.find((one) => one.id === row.id)).length + saved.filter((row) => !rows.some((one) => one.id === row.id)).length;
  const [first, second] = [sum(rows, "first"), sum(rows, "second")];
  return (
    <div className="flex w-full max-w-240 flex-col gap-4 @container">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-h4 font-semibold">{content.title}</h2>
          <p className="text-small text-fg-muted">{content.lead}</p>
        </div>
        <p className="text-small text-fg-muted">
          {content.total}: <span className="text-body font-semibold text-fg tabular-nums">{money.format(first + second)}</span>
        </p>
      </div>
      <EditableGrid aria-label={content.grid} columns={COLUMNS} rows={rows} onRowsChange={setRows} onAddRow={() => ({ id: `row-${rows.length}-${saved.length}`, item: "", team: content.teams[0], first: 0, second: 0, agreed: false })} />
      <div className="flex min-h-13 flex-wrap items-center justify-between gap-3 rounded-lg bg-muted px-4 py-2">
        <p role="status" className="text-small">
          {changes > 0 ? content.changed(changes) : content.saved}
        </p>
        {changes > 0 && (
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => setRows(saved)}>
              {content.discard}
            </Button>
            <Button size="sm" onClick={() => setSaved(rows)}>
              {content.save}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
