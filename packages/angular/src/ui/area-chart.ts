import { booleanAttribute, Component, computed, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";
import { Render } from "@/lib/render";
import {
  ChartAxes,
  ChartCard,
  chartEnd,
  ChartGrid,
  chartLabels,
  type ChartLabels,
  ChartLegend,
  ChartPlot,
  chartStart,
} from "./chart-parts";
import { axisFormatter, type ChartFormat, formatter, niceTicks, percent, seriesTone, sum } from "./chart-utils";

/** One place on the horizontal axis with a value for every series. */
export type SeriesDatum = { label: string; values: number[] };

/** Area Chart: lines over a light fill for a trend over time, with one series or a few, side by side or stacked. */
@Component({
  selector: "figure[liteAreaChart]",
  imports: [ChartAxes, ChartGrid, ChartLegend, ChartPlot, Render],
  host: { "data-slot": "area-chart" },
  template:
    chartStart +
    `

<div liteChartAxes thin [ticks]="ticks()" [tickFormat]="axisFormatter(format(), locale(), minMax()[1])" [height]="height()" [across]="data().map((d, i) => ({ at: x(i), text: d.label }))">
<div liteChartPlot [title]="title()" [hint]="words().hint" [points]="points()" track="x" class="h-full"><ng-template let-active="active">
<lite-chart-grid [ticks]="ticks()" />
<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute inset-0 size-full overflow-visible">
@for (layer of layers(); track $index; let s = $index) {<g [class]="seriesTone(s)">
<!-- Fills on top of each other turn muddy, so only the first series has one when they are side by side. -->
@if (stacked() || s === 0) {<polygon [attr.points]="line(layer, 1) + ' ' + line(layer, 0, true)" [class]="cn('fill-current', stacked() ? 'opacity-25' : 'opacity-10')"></polygon>}
<polyline [attr.points]="line(layer, 1)" class="fill-none stroke-current" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"></polyline>
</g>}
</svg>
@if (active !== null) {
<div class="absolute inset-y-0 w-px -translate-x-1/2 bg-line-strong" [style]="{ left: x(active) + '%' }"></div>
@for (layer of layers(); track $index; let s = $index) {<span [class]="cn('absolute size-2 -translate-1/2 rounded-full bg-current ring-2 ring-bg', seriesTone(s))" [style]="{ left: x(active) + '%', top: (y(layer[active][1])) + '%' }"></span>}
}
</ng-template></div>
</div>
@if (series().length > 1) {<ul liteChartLegend [items]="series().map((label, s) => ({ label: label, tone: seriesTone(s) }))"></ul>}

` +
    chartEnd,
})
export class AreaChart extends ChartCard {
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  readonly format = input<ChartFormat>();
  readonly locale = input<string>();
  /** Replaces the built-in words. */
  readonly labels = input<Partial<ChartLabels>>();
  /** Names of the series, in the order of `values`. */
  readonly series = input.required<string[]>();
  readonly data = input.required<SeriesDatum[]>();
  /** Adds the series up, so the top line is the total. */
  readonly stacked = input(false, { transform: booleanAttribute });
  /** Height of the plot in pixels. */
  readonly height = input(180, { transform: numberAttribute });
  protected readonly words = computed(() => chartLabels(this.labels()));
  protected readonly write = computed(() => formatter(this.format(), this.locale()));
  protected readonly total = computed(() => this.stacked() && this.series().length > 1);
  /** Bottom and top of every series at every place. */
  protected readonly layers = computed(() =>
    this.series().map((_, s) =>
      this.data().map((d) => {
        const base = this.stacked() ? sum(d.values.slice(0, s)) : 0;
        return [base, base + (d.values[s] ?? 0)] as const;
      }),
    ),
  );
  protected readonly all = computed(() => this.layers().flat(2));
  protected readonly ticks = computed(() => niceTicks(Math.min(0, ...this.all()), Math.max(0, ...this.all())));
  protected readonly minMax = computed(() => [this.ticks()[0], this.ticks()[this.ticks().length - 1]]);
  protected x(i: number) {
    return this.data().length > 1 ? (i / (this.data().length - 1)) * 100 : 50;
  }
  protected y(value: number) {
    return 100 - percent(value, this.minMax()[0], this.minMax()[1]);
  }
  protected readonly points = computed(() =>
    this.data().map((d, i) => ({
      x: this.x(i),
      y: Math.min(...this.layers().map((layer) => this.y(layer[i][1]))),
      label: d.label,
      rows: [
        ...this.series().map((name, s) => ({
          label: this.series().length > 1 ? name : undefined,
          value: this.write()(d.values[s] ?? 0),
          tone: seriesTone(s),
        })),
        ...(this.total() ? [{ label: this.words().total, value: this.write()(sum(d.values)) }] : []),
      ],
    })),
  );
  protected readonly table = computed(() => ({
    columns: [this.words().name, ...this.series(), ...(this.total() ? [this.words().total] : [])],
    rows: this.data().map((d) => ({
      label: d.label,
      cells: [...this.series().map((_, s) => this.write()(d.values[s] ?? 0)), ...(this.total() ? [this.write()(sum(d.values))] : [])],
    })),
  }));
  /** The points of the bottom (0) or the top (1) of a layer. */
  protected line(layer: (readonly [number, number])[], edge: 0 | 1, back = false) {
    const points = layer.map((d, i) => `${this.x(i)},${this.y(d[edge])}`);
    return (back ? points.reverse() : points).join(" ");
  }
  protected readonly axisFormatter = axisFormatter;
  protected readonly seriesTone = seriesTone;
  protected override readonly cn = cn;
}
