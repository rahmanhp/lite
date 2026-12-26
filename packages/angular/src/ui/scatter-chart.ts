import { Component, computed, input, numberAttribute } from "@angular/core";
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
import { axisFormatter, type ChartFormat, formatter, niceTicks, percent, seriesTone } from "./chart-utils";

export type ScatterSeries = { name: string; points: { x: number; y: number; label?: string }[] };

/** Scatter Chart: one dot per item on two measures, to see if they move together and which items stand out. */
@Component({
  selector: "figure[liteScatterChart]",
  imports: [ChartAxes, ChartGrid, ChartLegend, ChartPlot, Render],
  host: { "data-slot": "scatter-chart" },
  template:
    chartStart +
    `

<div class="flex flex-col gap-1 text-caption text-fg-muted">
<span aria-hidden="true">{{ yLabel() }}</span>
<div liteChartAxes [ticks]="ticks()" [tickFormat]="axisFormatter(format(), locale(), ticks().at(-1))" [height]="height()" [across]="across().map((tick) => ({ at: x(tick), text: tickX()(tick) }))">
<div liteChartPlot [title]="title()" [hint]="words().hint" track="xy" class="h-full" [points]="dots().map((dot) => ({ x: x(dot.x), y: y(dot.y), label: dot.name, rows: [ { value: writeX()(dot.x), label: xLabel() }, { value: writeY()(dot.y), label: yLabel() }, ], }))"><ng-template let-active="active">
<lite-chart-grid [ticks]="ticks()" />
@for (dot of dots(); track $index; let i = $index) {<span [class]="cn('absolute size-2.5 -translate-1/2 rounded-full bg-current ring-2 ring-bg transition-transform', seriesTone(dot.s), active === i && 'z-1 scale-150')" [style]="{ left: x(dot.x) + '%', top: y(dot.y) + '%' }"></span>}
</ng-template></div>
</div>
<span aria-hidden="true" class="text-right">{{ xLabel() }}</span>
</div>
@if (series().length > 1) {<ul liteChartLegend [items]="series().map((group, s) => ({ label: group.name, tone: seriesTone(s) }))"></ul>}

` +
    chartEnd,
})
export class ScatterChart extends ChartCard {
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  readonly format = input<ChartFormat>();
  readonly locale = input<string>();
  /** Replaces the built-in words. */
  readonly labels = input<Partial<ChartLabels>>();
  /** Up to three groups. */
  readonly series = input.required<ScatterSeries[]>();
  /** What the horizontal axis measures. */
  readonly xLabel = input.required<string>();
  /** What the vertical axis measures. */
  readonly yLabel = input.required<string>();
  /** How numbers on the horizontal axis are written; `format` is for the vertical one. */
  readonly xFormat = input<ChartFormat>();
  /** Height of the plot in pixels. */
  readonly height = input(220, { transform: numberAttribute });
  protected readonly words = computed(() => chartLabels(this.labels()));
  protected readonly writeX = computed(() => formatter(this.xFormat(), this.locale()));
  protected readonly writeY = computed(() => formatter(this.format(), this.locale()));
  protected readonly dots = computed(() =>
    this.series().flatMap((group, s) => group.points.map((point) => ({ ...point, s, name: point.label ?? group.name }))),
  );
  protected readonly across = computed(() =>
    niceTicks(Math.min(...this.dots().map((dot) => dot.x)), Math.max(...this.dots().map((dot) => dot.x))),
  );
  protected readonly ticks = computed(() =>
    niceTicks(Math.min(...this.dots().map((dot) => dot.y)), Math.max(...this.dots().map((dot) => dot.y))),
  );
  protected x(value: number) {
    return percent(value, this.across()[0], this.across()[this.across().length - 1]);
  }
  protected y(value: number) {
    return 100 - percent(value, this.ticks()[0], this.ticks()[this.ticks().length - 1]);
  }
  protected readonly tickX = computed(() => axisFormatter(this.xFormat(), this.locale(), this.across().at(-1)));
  protected readonly table = computed(() => ({
    columns: [this.words().name, this.xLabel(), this.yLabel()],
    rows: this.dots().map((dot) => ({ label: dot.name, cells: [this.writeX()(dot.x), this.writeY()(dot.y)] })),
  }));
  protected readonly axisFormatter = axisFormatter;
  protected override readonly cn = cn;
  protected readonly seriesTone = seriesTone;
}
