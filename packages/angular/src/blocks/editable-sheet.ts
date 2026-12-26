import { Component, computed, signal } from "@angular/core";
import { Button } from "@/components/ui/button";
import { EditableGrid, type GridColumn, type GridRow } from "@/components/ui/editable-grid";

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

const amount = {
  type: "number",
  width: 112,
  format: (value) => (typeof value === "number" ? money.format(value) : ""),
  validate: (value) => (Number(value) < 0 ? content.low : undefined),
} satisfies Partial<GridColumn>;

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
@Component({
  selector: "app-editable-sheet",
  imports: [Button, EditableGrid],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-240 flex-col gap-4 @container">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
          <p class="text-small text-fg-muted">{{ content.lead }}</p>
        </div>
        <p class="text-small text-fg-muted">
          {{ content.total }}:
          <span class="text-body font-semibold text-fg tabular-nums">{{ money.format(firstSecond()[0] + firstSecond()[1]) }}</span>
        </p>
      </div>
      <div liteEditableGrid [(rows)]="rows" [aria-label]="content.grid" [columns]="COLUMNS" [onAddRow]="addRow"></div>
      <div class="flex min-h-13 flex-wrap items-center justify-between gap-3 rounded-lg bg-muted px-4 py-2">
        <p role="status" class="text-small">{{ changes() > 0 ? content.changed(changes()) : content.saved }}</p>
        @if (changes() > 0) {
          <div class="flex gap-2">
            <button liteButton size="sm" variant="ghost" (click)="rows.set(saved())">{{ content.discard }}</button>
            <button liteButton size="sm" (click)="saved.set(rows())">{{ content.save }}</button>
          </div>
        }
      </div>
    </div>
  `,
})
export class EditableSheet {
  protected readonly saved = signal(ROWS);
  protected readonly rows = signal(ROWS);
  protected readonly changes = computed(
    () =>
      this.rows().filter((row) => row !== this.saved().find((one) => one.id === row.id)).length +
      this.saved().filter((row) => !this.rows().some((one) => one.id === row.id)).length,
  );
  protected readonly firstSecond = computed(() => [sum(this.rows(), "first"), sum(this.rows(), "second")]);
  protected readonly addRow = () => ({
    id: `row-${this.rows().length}-${this.saved().length}`,
    item: "",
    team: content.teams[0],
    first: 0,
    second: 0,
    agreed: false,
  });
  protected readonly content = content;
  protected readonly money = money;
  protected readonly COLUMNS = COLUMNS;
}
