import { Component, computed, input, numberAttribute, signal } from "@angular/core";
import { arrowDownStrokeIcon, arrowUpStrokeIcon, caretUpDownStrokeIcon, magnifyingStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { type Content, Render } from "@/lib/render";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { Input, InputGroup } from "./input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

export type DataTableColumn<Row> = {
  key: string;
  header: string;
  cell: (row: Row) => Content;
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

type Sort = { key: string; dir: "ascending" | "descending" } | null;

/**
 * Figma `Web / Data Table`: a Table with a toolbar (small Input, Secondary buttons), row checkboxes, sortable
 * headers and a footer with the selection count and Previous / Next.
 */
@Component({
  selector: "[liteDataTable]",
  imports: [Button, Checkbox, Icon, Input, InputGroup, Render, Table, TableBody, TableCell, TableHead, TableHeader, TableRow],
  host: { "data-slot": "data-table", "[class]": "classes()" },
  template: `
    <div class="flex items-center gap-2">
      <ng-template #leadingIconContent> <svg [liteIcon]="magnifyingStrokeIcon"></svg> </ng-template>
      <div liteInputGroup [leadingIcon]="leadingIconContent" size="sm" class="min-w-0 flex-1">
        <input
          liteInput
          size="sm"
          type="search"
          [aria-label]="labels().search"
          [attr.placeholder]="labels().search"
          [value]="query()"
          (input)="onInputInput($event)"
        />
      </div>
      <ng-container *liteRender="toolbar(); let text">{{ text }}</ng-container>
    </div>
    <div liteTable>
      <thead liteTableHeader>
        <tr liteTableRow>
          <th liteTableHead class="w-4 pr-0">
            <button
              liteCheckbox
              size="sm"
              [aria-label]="labels().selectAll"
              [checked]="allOnPage() ? true : someOnPage() ? 'indeterminate' : false"
              (checkedChange)="toggle(pageIds(), $event === true)"
            ></button>
          </th>
          @for (column of columns(); track column.key) {
            <th
              liteTableHead
              [aria-sort]="column.sortValue ? (dirOf(column.key) ?? 'none') : undefined"
              [class]="cn(column.align === 'end' && 'text-right', column.className)"
            >
              @if (column.sortValue) {
                <button
                  type="button"
                  (click)="toggleSort(column.key)"
                  [class]="
                    cn(
                      'inline-flex cursor-pointer items-center gap-1.5 rounded-sm transition-colors hover:text-fg',
                      dirOf(column.key) && 'text-fg'
                    )
                  "
                >
                  {{ column.header }}&ngsp;<svg
                    [liteIcon]="
                      dirOf(column.key) === 'ascending'
                        ? arrowUpStrokeIcon
                        : dirOf(column.key) === 'descending'
                          ? arrowDownStrokeIcon
                          : caretUpDownStrokeIcon
                    "
                    class="size-3.5"
                  ></svg>
                </button>
              } @else {
                {{ column.header }}
              }
            </th>
          }
        </tr>
      </thead>
      <tbody liteTableBody>
        @if (pageRows().length === 0) {
          <tr liteTableRow>
            <td liteTableCell [attr.colspan]="columns().length + 1" class="text-center text-fg-muted">{{ labels().empty }}</td>
          </tr>
        } @else {
          @for (row of pageRows(); track getRowId()(row)) {
            <tr liteTableRow [attr.data-state]="selected().has(getRowId()(row)) ? 'selected' : undefined">
              <td liteTableCell class="w-4 pr-0">
                <button
                  liteCheckbox
                  size="sm"
                  [aria-label]="labels().selectRow(getRowId()(row))"
                  [checked]="selected().has(getRowId()(row))"
                  (checkedChange)="toggle([getRowId()(row)], $event === true)"
                ></button>
              </td>
              @for (column of columns(); track column.key) {
                <td liteTableCell [class]="cn(column.align === 'end' && 'text-right', column.className)">
                  <ng-container *liteRender="column.cell(row); let text">{{ text }}</ng-container>
                </td>
              }
            </tr>
          }
        }
      </tbody>
    </div>
    <div class="flex flex-wrap items-center justify-between gap-2">
      <p role="status" class="text-caption text-fg-muted">{{ labels().selected(selected().size, rows().length) }}</p>
      <div class="flex items-center gap-2">
        <button liteButton variant="secondary" size="sm" [attr.disabled]="current() === 0 ? '' : null" (click)="page.set(current() - 1)">
          {{ labels().previous }}
        </button>
        <button
          liteButton
          variant="secondary"
          size="sm"
          [attr.disabled]="current() >= pages() - 1 ? '' : null"
          (click)="page.set(current() + 1)"
        >
          {{ labels().next }}
        </button>
      </div>
    </div>
  `,
})
export class DataTable<Row> {
  readonly columns = input.required<DataTableColumn<Row>[]>();
  readonly rows = input.required<Row[]>();
  readonly getRowId = input.required<(row: Row) => string>();
  /** Text the search field matches against (case-insensitive). */
  readonly searchText = input<((row: Row) => string) | undefined>();
  readonly pageSize = input(10, { transform: numberAttribute });
  readonly labels = input.required<DataTableLabels>();
  /** Extra controls next to the search field, such as a filter button. */
  readonly toolbar = input<Content>();
  protected readonly query = signal("");
  protected readonly sort = signal<Sort>(null);
  protected readonly selected = signal<Set<string>>(new Set());
  protected readonly page = signal(0);
  protected readonly visible = computed(() => {
    const searchText = this.searchText();
    const q = this.query().trim().toLowerCase();
    let out = q && searchText ? this.rows().filter((row) => searchText(row).toLowerCase().includes(q)) : this.rows();
    const by = this.sort();
    const column = by && this.columns().find((c) => c.key === by.key);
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
  protected readonly pages = computed(() => Math.max(1, Math.ceil(this.visible().length / this.pageSize())));
  protected readonly current = computed(() => Math.min(this.page(), this.pages() - 1));
  protected readonly pageRows = computed(() =>
    this.visible().slice(this.current() * this.pageSize(), this.current() * this.pageSize() + this.pageSize()),
  );
  protected readonly pageIds = computed(() => this.pageRows().map(this.getRowId()));
  protected readonly allOnPage = computed(() => this.pageIds().length > 0 && this.pageIds().every((id) => this.selected().has(id)));
  protected readonly someOnPage = computed(() => this.pageIds().some((id) => this.selected().has(id)));
  protected toggle(ids: string[], on: boolean) {
    const next = new Set(this.selected());
    for (const id of ids) {
      if (on) next.add(id);
      else next.delete(id);
    }
    this.selected.set(next);
  }
  protected toggleSort(key: string) {
    const now = this.dirOf(key);
    this.sort.set(now === "ascending" ? { key, dir: "descending" } : now ? null : { key, dir: "ascending" });
  }
  protected dirOf(key: string) {
    const sort = this.sort();
    return sort?.key === key ? sort.dir : undefined;
  }
  protected onInputInput(event: Event) {
    this.query.set((event.target as HTMLInputElement).value);
    this.page.set(0);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-full flex-col gap-3", this.userClass()));
  protected readonly magnifyingStrokeIcon = magnifyingStrokeIcon;
  protected readonly cn = cn;
  protected readonly arrowUpStrokeIcon = arrowUpStrokeIcon;
  protected readonly arrowDownStrokeIcon = arrowDownStrokeIcon;
  protected readonly caretUpDownStrokeIcon = caretUpDownStrokeIcon;
}
