import { Component, computed, signal } from "@angular/core";
import { filterStrokeIcon } from "@liteds/icons-angular";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FilterBuilder, type FilterField, type FilterGroup, type FilterRule } from "@/components/ui/filter-builder";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";

/** Example content: replace it with your own. */
const content = {
  title: "Customers",
  views: "Saved views",
  filter: "Filter",
  save: "Save as view",
  name: "Name of the view",
  placeholder: "Big teams",
  confirm: "Save",
  count: (count: number) => (count === 1 ? "1 customer" : `${count} customers`),
  empty: "No customer fits these filters.",
  columns: { name: "Customer", plan: "Plan", seats: "Seats", state: "State" },
  states: { active: "Active", trial: "Trial", late: "Payment late" },
} as const;

type State = keyof typeof content.states;

const ROWS: { name: string; plan: string; seats: number; state: State }[] = [
  { name: "Northwind Studio", plan: "Business", seats: 48, state: "active" },
  { name: "Kopi Pagi", plan: "Team", seats: 9, state: "late" },
  { name: "Harbor Labs", plan: "Business", seats: 31, state: "trial" },
  { name: "Batik Muda", plan: "Team", seats: 14, state: "active" },
  { name: "Lumen Press", plan: "Starter", seats: 3, state: "trial" },
  { name: "Riverbank School", plan: "Business", seats: 120, state: "active" },
];

const TONES = { active: "success", trial: "secondary", late: "danger" } as const;

const options = (values: string[]) => values.map((value) => ({ value, label: value }));

const FIELDS: FilterField[] = [
  { id: "name", label: "Customer", type: "text" },
  { id: "plan", label: "Plan", type: "select", options: options(["Starter", "Team", "Business"]) },
  { id: "seats", label: "Seats", type: "number" },
  { id: "state", label: "State", type: "select", options: Object.entries(content.states).map(([value, label]) => ({ value, label })) },
];

type View = { id: string; name: string; filter: FilterGroup };

const none: FilterGroup = { id: "root", match: "all", rules: [] };

const VIEWS: View[] = [
  { id: "all", name: "All", filter: none },
  { id: "trials", name: "Trials", filter: { ...none, rules: [{ id: "a", field: "state", operator: "is", value: "trial" }] } },
  { id: "large", name: "Large teams", filter: { ...none, rules: [{ id: "a", field: "seats", operator: "more", value: "30" }] } },
];

const fits = (row: (typeof ROWS)[number], rule: FilterRule | FilterGroup): boolean => {
  if ("rules" in rule) {
    if (rule.rules.length === 0) return true;
    return rule.match === "all" ? rule.rules.every((one) => fits(row, one)) : rule.rules.some((one) => fits(row, one));
  }
  const text = String(row[rule.field as keyof typeof row]).toLowerCase();
  const value = rule.value.trim().toLowerCase();
  if (rule.operator === "empty") return text === "";
  if (rule.operator === "notEmpty") return text !== "";
  // A rule without a value is not finished yet, so it hides nothing.
  if (!value) return true;
  switch (rule.operator) {
    case "contains":
      return text.includes(value);
    case "notContains":
      return !text.includes(value);
    case "isNot":
      return text !== value;
    case "more":
      return Number(text) > Number(value);
    case "less":
      return Number(text) < Number(value);
    default:
      return text === value;
  }
};

/** A table with views to come back to: each one is a set of filters with a name, and people save their own. */
@Component({
  selector: "app-saved-views",
  imports: [
    Badge,
    Button,
    FilterBuilder,
    Icon,
    Input,
    Popover,
    PopoverContent,
    PopoverTrigger,
    Portal,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
    ToggleGroup,
    ToggleGroupItem,
  ],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-240 flex-col gap-4 @container">
      <div class="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <p role="status" class="text-small text-fg-muted">{{ content.count(rows().length) }}</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <div
          liteToggleGroup
          type="single"
          size="sm"
          [aria-label]="content.views"
          [value]="view()"
          (valueChange)="onToggleGroupUpdateModelValue($any($event))"
          class="max-w-full overflow-x-auto"
        >
          @for (one of views(); track one.id) {
            <button liteToggleGroupItem [value]="one.id" class="shrink-0">{{ one.name }}</button>
          }
        </div>
        <ng-container litePopover>
          <button litePopoverTrigger liteButton size="sm" variant="secondary">
            <svg [liteIcon]="filterStrokeIcon"></svg>{{ content.filter }}
            @if (filter().rules.length > 0) {
              <span liteBadge variant="secondary">{{ filter().rules.length }}</span>
            }
          </button>
          <div
            *litePortal
            litePopoverContent
            align="start"
            [aria-label]="content.filter"
            class="max-h-100 w-[min(36rem,calc(100vw-2rem))] overflow-y-auto"
          >
            <div liteFilterBuilder [(value)]="filter" [fields]="FIELDS" [maxDepth]="1"></div>
          </div>
        </ng-container>
        @if (changed()) {
          <ng-container litePopover [(open)]="saving">
            <button litePopoverTrigger liteButton size="sm" variant="ghost">{{ content.save }}</button>
            <div *litePortal litePopoverContent align="start" [aria-label]="content.save">
              <form class="flex gap-2" (submit)="onFormSubmit($event)">
                <input
                  liteInput
                  [(value)]="name"
                  [aria-label]="content.name"
                  [attr.placeholder]="content.placeholder"
                  class="min-w-0 flex-1"
                />
                <button liteButton type="submit">{{ content.confirm }}</button>
              </form>
            </div>
          </ng-container>
        }
      </div>
      @if (rows().length === 0) {
        <p class="rounded-lg border border-line px-4 py-10 text-center text-small text-fg-muted">{{ content.empty }}</p>
      } @else {
        <div liteTable>
          <thead liteTableHeader>
            <tr liteTableRow>
              <th liteTableHead>{{ content.columns.name }}</th>
              <th liteTableHead class="hidden @min-[34rem]:table-cell">{{ content.columns.plan }}</th>
              <th liteTableHead class="text-right">{{ content.columns.seats }}</th>
              <th liteTableHead>{{ content.columns.state }}</th>
            </tr>
          </thead>
          <tbody liteTableBody>
            @for (row of rows(); track row.name) {
              <tr liteTableRow>
                <td liteTableCell class="font-medium">{{ row.name }}</td>
                <td liteTableCell class="hidden text-fg-muted @min-[34rem]:table-cell">{{ row.plan }}</td>
                <td liteTableCell class="text-right tabular-nums">{{ row.seats }}</td>
                <td liteTableCell>
                  <span liteBadge [variant]="TONES[row.state]">{{ content.states[row.state] }}</span>
                </td>
              </tr>
            }
          </tbody>
        </div>
      }
    </div>
  `,
})
export class SavedViews {
  protected readonly views = signal(VIEWS);
  protected readonly view = signal("trials");
  protected readonly filter = signal(VIEWS[1].filter);
  protected readonly saving = signal(false);
  protected readonly name = signal("");
  protected readonly changed = computed(() => this.views().find((one) => one.id === this.view())?.filter !== this.filter());
  protected readonly rows = computed(() => ROWS.filter((row) => fits(row, this.filter())));
  protected onToggleGroupUpdateModelValue(id: string) {
    const next = this.views().find((one) => one.id === id) ?? this.views().find((one) => one.id === this.view());
    if (!next) return;
    this.view.set(next.id);
    this.filter.set(next.filter);
  }
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (!this.name().trim()) return;
    const id = `view-${this.views().length}`;
    this.views.set([...this.views(), { id, name: this.name().trim(), filter: this.filter() }]);
    this.view.set(id);
    this.name.set("");
    this.saving.set(false);
  }
  protected readonly content = content;
  protected readonly filterStrokeIcon = filterStrokeIcon;
  protected readonly FIELDS = FIELDS;
  protected readonly TONES = TONES;
}
