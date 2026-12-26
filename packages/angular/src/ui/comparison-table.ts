import { Component, computed, input } from "@angular/core";
import { checkStrokeIcon, minusStrokeIcon } from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { passClass } from "@/lib/reactive";
import { Icon } from "@/lib/icon";
import { type Content, Render } from "@/lib/render";
import { Badge } from "./badge";

const LABELS = { feature: "Feature", yes: "Included", no: "Not included" };

export type ComparisonColumn = {
  id: string;
  name: string;
  /** Under the name, such as a price. */
  detail?: Content;
  /** A word that sets this one apart, such as "Popular". The column gets a quiet color. */
  badge?: string;
  /** A button under the detail. */
  action?: Content;
};

export type ComparisonRow = {
  label: string;
  detail?: string;
  /** By column id: `true` is a check, `false` a dash, or the text or element to show. */
  values: Record<string, Content>;
};

const first = "sticky left-0 z-10 bg-bg";

/** Plans or products next to each other, one feature per row. The names of the features stay in view when it scrolls sideways. */
@Component({
  selector: "[liteComparisonTable]",
  imports: [Attrs, Badge, Icon, Render],
  host: {
    role: "region",
    "[attr.aria-label]": "caption()",
    tabindex: "0",
  },
  template: `
    <table
      data-slot="comparison-table"
      [class]="cn('w-full border-separate border-spacing-0 text-left text-small text-fg', userClass())"
      [liteAttrs]="this"
    >
      <caption class="sr-only">
        {{
          caption()
        }}
      </caption>
      <thead>
        <tr>
          <td [class]="cn(first, 'w-36 min-w-36 border-b border-line sm:w-56')">
            <span class="sr-only">{{ l().feature }}</span>
          </td>
          @for (column of columns(); track column.id) {
            <th
              scope="col"
              [class]="cn('min-w-32 border-b border-line p-4 text-center align-top font-regular', column.badge && 'bg-surface')"
            >
              <span class="flex flex-col items-center gap-1">
                <span class="flex min-h-5 flex-wrap items-center justify-center gap-1.5 text-body font-semibold"
                  >{{ column.name }}
                  @if (column.badge) {
                    <span liteBadge>{{ column.badge }}</span>
                  }
                </span>
                @if (column.detail) {
                  <span class="text-caption text-fg-muted">
                    <ng-container *liteRender="column.detail; let text">{{ text }}</ng-container>
                  </span>
                }
                @if (column.action) {
                  <span class="mt-2 w-full">
                    <ng-container *liteRender="column.action; let text">{{ text }}</ng-container>
                  </span>
                }
              </span>
            </th>
          }
        </tr>
      </thead>
      @for (group of groups(); track group.title ?? $index; let g = $index) {
        <tbody>
          @if (group.title) {
            <tr>
              <th scope="rowgroup" [class]="cn(first, 'border-b border-line px-4 pt-5 pb-2 text-caption font-semibold text-fg-muted')">
                {{ group.title }}
              </th>
              @for (column of columns(); track column.id) {
                <td [class]="cn('border-b border-line', column.badge && 'bg-surface')"></td>
              }
            </tr>
          }
          @for (row of group.rows; track row.label; let r = $index) {
            <tr>
              <th
                scope="row"
                [class]="
                  cn(
                    first,
                    !(g === groups().length - 1 && r === group.rows.length - 1) && 'border-b border-line',
                    'px-4 py-3 align-middle font-regular'
                  )
                "
              >
                {{ row.label }}
                @if (row.detail) {
                  <span class="block text-caption text-fg-muted">{{ row.detail }}</span>
                }
              </th>
              @for (column of columns(); track column.id) {
                <td
                  [class]="
                    cn(
                      !(g === groups().length - 1 && r === group.rows.length - 1) && 'border-b border-line',
                      'px-4 py-3 text-center align-middle',
                      column.badge && 'bg-surface'
                    )
                  "
                >
                  @if (typeof (row.values[column.id] ?? false) === "boolean") {
                    @if (row.values[column.id] ?? false) {
                      <svg [liteIcon]="checkStrokeIcon" class="mx-auto size-4.5 text-link"></svg>
                    } @else {
                      <svg [liteIcon]="minusStrokeIcon" class="mx-auto size-4 text-fg-subtle"></svg>
                    }
                    <span class="sr-only">{{ (row.values[column.id] ?? false) ? l().yes : l().no }}</span>
                  } @else {
                    <ng-container *liteRender="row.values[column.id] ?? false; let text">{{ text }}</ng-container>
                  }
                </td>
              }
            </tr>
          }
        </tbody>
      }
    </table>
  `,
})
export class ComparisonTable extends InnerAttrs {
  /** What is compared, read by screen readers. */
  readonly caption = input.required<string>();
  readonly columns = input.required<ComparisonColumn[]>();
  readonly groups = input.required<{ title?: string; rows: ComparisonRow[] }[]>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  readonly userClass = input("", { alias: "class" });
  protected readonly cn = cn;
  protected readonly first = first;
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly minusStrokeIcon = minusStrokeIcon;
  constructor() {
    super();
    passClass("relative w-full overflow-x-auto rounded-lg border border-line bg-bg");
  }
}
