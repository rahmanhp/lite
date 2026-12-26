import { Component, computed, signal } from "@angular/core";
import { columnsStrokeIcon } from "@liteds/icons-angular";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SortableList } from "@/components/ui/sortable-list";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";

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
@Component({
  selector: "app-column-chooser",
  imports: [
    Badge,
    Button,
    Checkbox,
    Icon,
    Popover,
    PopoverContent,
    PopoverTrigger,
    Portal,
    SortableList,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  ],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-240 flex-col gap-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <ng-container litePopover>
          <button litePopoverTrigger liteButton size="sm" variant="secondary">
            <svg [liteIcon]="columnsStrokeIcon"></svg>{{ content.button
            }}<span liteBadge variant="secondary">{{ visible().length + 1 }}</span>
          </button>
          <div *litePortal litePopoverContent align="end" [aria-label]="content.button" class="flex w-80 flex-col gap-3">
            <p class="text-caption text-fg-muted">{{ content.hint }}</p>
            <lite-sortable-list [(items)]="columns" [aria-label]="content.button" [item]="itemContent"
              ><ng-template #itemContent let-column="item">
                <label class="flex cursor-pointer items-center gap-2.5 text-small">
                  <button liteCheckbox [checked]="shown().includes(column.id)" (checkedChange)="show(column.id, $event === true)"></button
                  >{{ column.label }}</label
                >
              </ng-template></lite-sortable-list
            >
            <div class="flex items-center justify-between gap-2">
              <span role="status" class="text-caption text-fg-muted">{{ content.shown(visible().length + 1, columns().length + 1) }}</span>
              <button liteButton size="sm" variant="ghost" (click)="onButtonClick()">{{ content.reset }}</button>
            </div>
          </div>
        </ng-container>
      </div>
      <div role="region" [attr.aria-label]="content.title" tabindex="0" class="overflow-x-auto rounded-md border border-line">
        <div liteTable containerClassName="overflow-visible border-0">
          <thead liteTableHeader>
            <tr liteTableRow>
              <th liteTableHead>{{ content.first.label }}</th>
              @for (column of visible(); track column.id) {
                <th liteTableHead [class]="cn(column.number &amp;&amp; 'text-right')">{{ column.label }}</th>
              }
            </tr>
          </thead>
          <tbody liteTableBody>
            @for (row of content.rows; track row["name"]) {
              <tr liteTableRow>
                <td liteTableCell class="font-medium whitespace-nowrap">{{ row["name"] }}</td>
                @for (column of visible(); track column.id) {
                  <td liteTableCell [class]="cn('whitespace-nowrap text-fg-muted', column.number &amp;&amp; 'text-right tabular-nums')">
                    {{ row[column.id] }}
                  </td>
                }
              </tr>
            }
          </tbody>
        </div>
      </div>
    </div>
  `,
})
export class ColumnChooser {
  protected readonly columns = signal(content.columns);
  protected readonly shown = signal(content.start);
  protected readonly visible = computed(() => this.columns().filter((column) => this.shown().includes(column.id)));
  protected show(id: string, on: boolean) {
    this.shown.set(on ? [...this.shown(), id] : this.shown().filter((one) => one !== id));
  }
  protected onButtonClick() {
    this.columns.set(content.columns);
    this.shown.set(content.start);
  }
  protected readonly content = content;
  protected readonly columnsStrokeIcon = columnsStrokeIcon;
  protected readonly cn = cn;
}
