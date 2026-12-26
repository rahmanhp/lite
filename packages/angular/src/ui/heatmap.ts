import { booleanAttribute, Component, computed, input } from "@angular/core";
import { cn } from "@/lib/cn";
import { Render } from "@/lib/render";
import { ChartCard, chartEnd, chartLabels, type ChartLabels, ChartPlot, chartStart } from "./chart-parts";
import { type ChartFormat, formatter } from "./chart-utils";

const LABELS = { less: "Less", more: "More" };

/** Five steps of one color, light to dark; the text color of each reads well on it in Light and Dark. */
const STEPS = [
  "bg-primary/10 text-fg",
  "bg-primary/25 text-fg",
  "bg-primary/45 text-fg",
  "bg-primary/60 text-fg",
  "bg-primary text-primary-fg",
];

/** Heatmap: a grid where a darker cell is a higher number, to find busy hours or how groups come back over time. */
@Component({
  selector: "figure[liteHeatmap]",
  imports: [ChartPlot, Render],
  host: { "data-slot": "heatmap" },
  template:
    chartStart +
    `

<div class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-caption text-fg-muted">
<div aria-hidden="true" class="col-start-2 flex">
@for (column of columns(); track $index; let c = $index) {
@if (c % every() === 0) {<span class="min-w-0 text-center whitespace-nowrap" [style]="{ width: ((100 / columns().length) * every()) + '%', textAlign: every() > 1 ? 'left' : undefined }">{{ column }}</span>}
}
</div>
<div aria-hidden="true" class="flex flex-col">
@for (row of rows(); track $index; let r = $index) {<span class="flex flex-1 items-center whitespace-nowrap">{{ row.label }}</span>}
</div>
<div liteChartPlot [title]="title()" [hint]="words().hint" [points]="points()" [step]="columns().length"><ng-template let-active="active">
@for (row of rows(); track $index; let r = $index) {<div class="flex">
@for (_ of columns(); track $index; let c = $index) {<span [attr.data-point]="row.values[c] == null ? undefined : r * columns().length + c" [class]="cn('flex min-w-0 flex-1 p-px', showValues() ? 'h-8' : 'h-6')">
<span [class]="cn('flex min-w-0 flex-1 items-center justify-center rounded-sm tabular-nums', row.values[c] == null ? '' : STEPS[step(row.values[c]!)], active === r * columns().length + c && 'outline-2 outline-fg')">
@if (showValues() && row.values[c] != null) {{{ write()(row.values[c]!) }}}
</span>
</span>}
</div>}
</ng-template></div>
<div aria-hidden="true" class="col-start-2 flex items-center justify-end gap-1 pt-1.5">
<span class="pr-1">{{ words().less }}</span>
@for (color of STEPS; track color) {<span [class]="cn('size-3 rounded-sm', color)"></span>}
<span class="pl-1">{{ words().more }}</span>
</div>
</div>

` +
    chartEnd,
})
export class Heatmap extends ChartCard {
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  readonly format = input<ChartFormat>();
  readonly locale = input<string>();
  /** Names across the top, such as hours. */
  readonly columns = input.required<string[]>();
  /** A row per name; `null` leaves a cell empty. */
  readonly rows = input.required<{ label: string; values: (number | null)[] }[]>();
  /** Writes the number in every cell. Use it with eight columns or fewer. */
  readonly showValues = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<ChartLabels & typeof LABELS>>();
  protected readonly words = computed(() => {
    const labels = this.labels();
    return { ...LABELS, ...chartLabels(labels), ...labels };
  });
  protected readonly write = computed(() => formatter(this.format(), this.locale()));
  protected readonly values = computed(() => this.rows().flatMap((row) => row.values.filter((value) => value !== null)));
  protected readonly low = computed(() => Math.min(...this.values()));
  protected readonly high = computed(() => Math.max(...this.values()));
  protected step(value: number) {
    return this.high() === this.low()
      ? 0
      : Math.min(STEPS.length - 1, Math.floor(((value - this.low()) / (this.high() - this.low())) * STEPS.length));
  }
  protected readonly every = computed(() => (this.showValues() ? 1 : Math.ceil(this.columns().length / 12)));
  protected readonly points = computed(() => {
    const rows = this.rows();
    return rows.flatMap((row, r) =>
      this.columns().map((column, c) => ({
        x: ((c + 0.5) / this.columns().length) * 100,
        y: ((r + 0.5) / rows.length) * 100,
        label: `${row.label}, ${column}`,
        rows: [{ value: row.values[c] == null ? "–" : this.write()(row.values[c]!) }],
      })),
    );
  });
  protected readonly table = computed(() => ({
    columns: [this.words().name, ...this.columns()],
    rows: this.rows().map((row) => ({
      label: row.label,
      cells: this.columns().map((_, c) => (row.values[c] == null ? "–" : this.write()(row.values[c]!))),
    })),
  }));
  protected override readonly cn = cn;
  protected readonly STEPS = STEPS;
}
