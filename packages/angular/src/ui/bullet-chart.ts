import { Component, computed, input } from "@angular/core";
import { cn } from "@/lib/cn";
import { Render } from "@/lib/render";
import { ChartCard, chartEnd, chartLabels, type ChartLabels, ChartPlot, chartStart } from "./chart-parts";
import { type ChartFormat, formatter, percent, seriesTone } from "./chart-utils";

const LABELS = { target: "Target" };

export type BulletItem = {
  label: string;
  value: number;
  target?: number;
  /** The end of the row; by default the highest of value, target and ranges. */
  max?: number;
  /** Ends of the shaded ranges behind the bar, from low to high, such as poor and fair. */
  ranges?: number[];
};

/** Range shades, the darkest for the lowest range. */
const SHADES = ["bg-line-strong", "bg-line", "bg-muted"];

/** Bullet Chart: a value against its target in one thin row, with ranges behind it, for a list of goals. */
@Component({
  selector: "figure[liteBulletChart]",
  imports: [ChartPlot, Render],
  host: { "data-slot": "bullet-chart" },
  template:
    chartStart +
    `

<div liteChartPlot [title]="title()" [hint]="words().hint" track="y" class="flex flex-col" [points]="rows().map((row, i) => ({ x: row.at(row.value), y: ((i + 0.5) / rows().length) * 100, label: row.label, rows: [ { value: write()(row.value), tone: seriesTone(0) }, ...(row.target === undefined ? [] : [{ value: write()(row.target), label: words().target }]), ], }))"><ng-template>
@for (row of rows(); track $index; let i = $index) {<div [attr.data-point]="i" class="flex flex-col gap-1.5 py-2 first:pt-0 last:pb-0">
<span class="flex items-baseline justify-between gap-3 text-caption">
<span class="text-fg-muted">{{ row.label }}</span>
<span class="font-semibold text-fg tabular-nums">{{ write()(row.value) }}</span>
</span>
<span class="relative flex h-5 items-center">
<!-- The widest range first, so the shorter ones lie on top of it. -->
@for (end of row.ends; track $index; let r = $index) {<span [class]="cn('absolute inset-y-0 left-0 rounded-sm', SHADES[Math.max(0, SHADES.length - 1 - r)])" [style]="{ width: row.at(end) + '%' }"></span>}
<span [class]="cn('absolute left-0 h-2 rounded-r-sm bg-current', seriesTone(0))" [style]="{ width: row.at(row.value) + '%' }"></span>
@if (row.target !== undefined) {<span class="absolute inset-y-0.5 w-0.5 -translate-x-1/2 rounded-full bg-fg" [style]="{ left: 'clamp(1px, ' + row.at(row.target) + '%, calc(100% - 1px))' }"></span>}
</span>
</div>}
</ng-template></div>
<span aria-hidden="true" class="flex items-center gap-1.5 text-caption text-fg-muted">
<span class="h-3 w-0.5 rounded-full bg-fg"></span>&ngsp;{{ words().target }}</span>

` +
    chartEnd,
})
export class BulletChart extends ChartCard {
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  readonly format = input<ChartFormat>();
  readonly locale = input<string>();
  readonly data = input.required<BulletItem[]>();
  readonly labels = input<Partial<ChartLabels & typeof LABELS>>();
  protected readonly words = computed(() => {
    const labels = this.labels();
    return { ...LABELS, ...chartLabels(labels), ...labels };
  });
  protected readonly write = computed(() => formatter(this.format(), this.locale()));
  protected readonly rows = computed(() =>
    this.data().map((d) => {
      const max = d.max ?? Math.max(d.value, d.target ?? 0, ...(d.ranges ?? []));
      return {
        ...d,
        max,
        // The longest first: the shorter ones lie on top of it.
        ends: [...(d.ranges ?? []).filter((end) => end < max), max].reverse(),
        at: (value: number) => Math.min(100, Math.max(0, percent(value, 0, max))),
      };
    }),
  );
  protected readonly table = computed(() => ({
    columns: [this.words().name, this.words().value, this.words().target],
    rows: this.data().map((d) => ({
      label: d.label,
      cells: [this.write()(d.value), d.target === undefined ? "–" : this.write()(d.target)],
    })),
  }));
  protected readonly seriesTone = seriesTone;
  protected override readonly cn = cn;
  protected readonly SHADES = SHADES;
  protected readonly Math = Math;
}
