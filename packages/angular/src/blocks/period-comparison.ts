import { Component, computed, signal } from "@angular/core";
import { AreaChart } from "@/components/ui/area-chart";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/cn";
import { Portal } from "@/lib/overlay";

/** Example content: replace it with your own. */
const content = {
  title: "Compare periods",
  now: "December 2026",
  with: "Compare with",
  periods: { month: "November 2026", year: "December 2025" },
  metric: "Number",
  short: { now: "Now", before: "Before", change: "Change" },
  hint: "Choose a row to see it in the chart.",
  weeks: ["Week 1", "Week 2", "Week 3", "Week 4"],
} as const;

type Compare = keyof typeof content.periods;

type Metric = {
  id: string;
  label: string;
  format: Intl.NumberFormatOptions;
  lowerIsBetter?: boolean;
  total: (weeks: number[]) => number;
  now: number[];
  month: number[];
  year: number[];
};

const usd: Intl.NumberFormatOptions = { style: "currency", currency: "USD", maximumFractionDigits: 0 };

const sum = (weeks: number[]) => weeks.reduce((total, week) => total + week, 0);

const average = (weeks: number[]) => sum(weeks) / weeks.length;

const METRICS: Metric[] = [
  {
    id: "revenue",
    label: "Revenue",
    format: usd,
    total: sum,
    now: [11200, 12400, 14100, 10500],
    month: [10100, 10600, 11200, 10400],
    year: [7800, 8300, 9600, 7100],
  },
  {
    id: "orders",
    label: "Orders",
    format: {},
    total: sum,
    now: [310, 342, 398, 286],
    month: [298, 305, 322, 300],
    year: [240, 251, 290, 214],
  },
  {
    id: "basket",
    label: "Average order",
    format: { ...usd, maximumFractionDigits: 2 },
    total: average,
    now: [36.13, 36.26, 35.43, 36.71],
    month: [33.89, 34.75, 34.78, 34.67],
    year: [32.5, 33.07, 33.1, 33.18],
  },
  {
    id: "returns",
    label: "Returns",
    format: {},
    lowerIsBetter: true,
    total: sum,
    now: [14, 17, 21, 18],
    month: [16, 15, 14, 15],
    year: [15, 19, 22, 17],
  },
];

const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" });

/** This month next to another one: every number with its change, and the chosen one week by week. */
@Component({
  selector: "app-period-comparison",
  imports: [
    AreaChart,
    Badge,
    Portal,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  ],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-220 flex-col gap-4 @container">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
          <p class="text-small text-fg-muted">{{ content.now }}</p>
        </div>
        <ng-container liteSelect [value]="compare()" (valueChange)="compare.set($any($event))">
          <button liteSelectTrigger size="sm" [aria-label]="content.with" class="w-44">
            <span liteSelectValue></span>
          </button>
          <div *litePortal liteSelectContent>
            @for (item of Object.entries(content.periods); track item[0]) {
              @let id = item[0]; @let label = item[1];
              <div liteSelectItem [value]="id">{{ label }}</div>
            }
          </div>
        </ng-container>
      </div>
      <figure
        liteAreaChart
        class="max-w-none"
        [title]="metric().label"
        [series]="[content.now, content.periods[compare()]]"
        [format]="metric().format"
        [data]="content.weeks.map((label, i) => ({ label: label, values: [metric().now[i], metric()[compare()][i]] }))"
      ></figure>
      <p class="text-caption text-fg-muted">{{ content.hint }}</p>
      <div liteTable>
        <thead liteTableHeader>
          <tr liteTableRow>
            <th liteTableHead>{{ content.metric }}</th>
            <th liteTableHead class="text-right">{{ content.short.now }}</th>
            <th liteTableHead class="hidden text-right @min-[34rem]:table-cell">{{ content.short.before }}</th>
            <th liteTableHead class="text-right">{{ content.short.change }}</th>
          </tr>
        </thead>
        <tbody liteTableBody>
          @for (one of METRICS; track one.id) {
            <tr liteTableRow [class]="cn(one.id === selected() &amp;&amp; 'bg-primary-subtle')">
              <td liteTableCell>
                <button
                  type="button"
                  [attr.aria-pressed]="one.id === selected()"
                  (click)="selected.set(one.id)"
                  class="cursor-pointer rounded-sm font-medium hover:underline"
                >
                  {{ one.label }}
                </button>
              </td>
              <td liteTableCell class="text-right tabular-nums">
                {{ value(one).format([one.total(one.now), one.total(one[compare()])][0]) }}
              </td>
              <td liteTableCell class="hidden text-right text-fg-muted tabular-nums @min-[34rem]:table-cell">
                {{ value2(one).format([one.total(one.now), one.total(one[compare()])][1]) }}
              </td>
              <td liteTableCell class="text-right">
                <span
                  liteBadge
                  [variant]="
                    (
                      one.lowerIsBetter
                        ? [one.total(one.now), one.total(one[compare()])][0] / [one.total(one.now), one.total(one[compare()])][1] - 1 < 0
                        : [one.total(one.now), one.total(one[compare()])][0] / [one.total(one.now), one.total(one[compare()])][1] - 1 > 0
                    )
                      ? 'success'
                      : 'danger'
                  "
                  >{{
                    percent.format(
                      [one.total(one.now), one.total(one[compare()])][0] / [one.total(one.now), one.total(one[compare()])][1] - 1
                    )
                  }}</span
                >
              </td>
            </tr>
          }
        </tbody>
      </div>
    </div>
  `,
})
export class PeriodComparison {
  protected readonly compare = signal<Compare>("month");
  protected readonly selected = signal(METRICS[0].id);
  protected readonly metric = computed(() => METRICS.find((one) => one.id === this.selected()) ?? METRICS[0]);
  protected value(one: any) {
    return new Intl.NumberFormat("en-US", one.format);
  }
  protected value2(one: any) {
    return new Intl.NumberFormat("en-US", one.format);
  }
  protected readonly content = content;
  protected readonly Object = Object;
  protected readonly METRICS = METRICS;
  protected readonly cn = cn;
  protected readonly percent = percent;
}
