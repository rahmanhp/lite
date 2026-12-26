import { Component, computed, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";
import { Render } from "@/lib/render";
import { type SeriesDatum } from "./area-chart";
import {
  ChartAxes,
  ChartBand,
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

/** One column of bars, at most 24px wide. Only the end away from zero is round, and parts of a stack keep a 2px gap. */
@Component({
  selector: "[liteBarChartBarSlot]",
  host: { class: "relative h-full max-w-6 min-w-0 flex-1" },
  template: `
    @for (item of bars(); track $index; let i = $index) {
      @let from = item[0];
      @let to = item[1];
      @if (from !== to) {
        <span
          data-slot="bar"
          [class]="
            cn(
              'absolute inset-x-0 bg-current',
              seriesTone(first() + i),
              to > 0 && to === top() && 'rounded-t-sm',
              to < 0 && to === bottom() && 'rounded-b-sm'
            )
          "
          [style]="{
            bottom: percent(Math.min(from, to), min(), max()) + '%',
            height:
              from === 0
                ? Math.abs(percent(to, min(), max()) - percent(from, min(), max())) + '%'
                : 'calc(' + Math.abs(percent(to, min(), max()) - percent(from, min(), max())) + '% - 2px)',
            marginBottom: from > 0 ? '2px' : undefined,
          }"
        ></span>
      }
    }
  `,
})
class BarSlot {
  readonly bars = input.required<(readonly [number, number])[]>();
  readonly first = input(0, { transform: numberAttribute });
  readonly min = input.required<number>();
  readonly max = input.required<number>();
  protected readonly top = computed(() => Math.max(...this.bars().map((bar) => bar[1])));
  protected readonly bottom = computed(() => Math.min(...this.bars().map((bar) => bar[1])));
  protected readonly cn = cn;
  protected readonly seriesTone = seriesTone;
  protected readonly percent = percent;
  protected readonly Math = Math;
}

/** Bar Chart: grouped bars to compare series with each other, stacked bars to compare totals and their parts. */
@Component({
  selector: "figure[liteBarChart]",
  imports: [BarSlot, ChartAxes, ChartBand, ChartGrid, ChartLegend, ChartPlot, Render],
  host: { "data-slot": "bar-chart" },
  template:
    chartStart +
    `

<div liteChartAxes [ticks]="ticks()" [tickFormat]="axisFormatter(format(), locale(), minMax()[1])" [height]="height()" [across]="data().map((d, i) => ({ at: points()[i].x, text: d.label }))">
<div liteChartPlot [title]="title()" [hint]="words().hint" [points]="points()" track="x" class="h-full"><ng-template let-active="active">
@if (active !== null) {
<div liteChartBand [index]="active" [count]="data().length"></div>
}
<lite-chart-grid [ticks]="ticks()" />
<div class="absolute inset-0 flex">
@for (group of bars(); track $index; let i = $index) {<div class="flex min-w-0 flex-1 justify-center">
<div class="flex w-3/4 justify-center gap-0.5">
@if (stacked()) {<div liteBarChartBarSlot [bars]="group" [min]="minMax()[0]" [max]="minMax()[1]"></div>} @else {
@for (bar of group; track $index; let s = $index) {<div liteBarChartBarSlot [bars]="[bar]" [first]="s" [min]="minMax()[0]" [max]="minMax()[1]"></div>}
}
</div>
</div>}
</div>
</ng-template></div>
</div>
@if (series().length > 1) {<ul liteChartLegend [items]="series().map((label, s) => ({ label: label, tone: seriesTone(s) }))"></ul>}

` +
    chartEnd,
})
export class BarChart extends ChartCard {
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  readonly format = input<ChartFormat>();
  readonly locale = input<string>();
  /** Replaces the built-in words. */
  readonly labels = input<Partial<ChartLabels>>();
  /** Names of the series, in the order of `values`. */
  readonly series = input.required<string[]>();
  readonly data = input.required<SeriesDatum[]>();
  /** `grouped` puts the bars of a place side by side, `stacked` on top of each other. */
  readonly layout = input<"grouped" | "stacked">("grouped");
  /** Height of the plot in pixels. */
  readonly height = input(180, { transform: numberAttribute });
  protected readonly words = computed(() => chartLabels(this.labels()));
  protected readonly write = computed(() => formatter(this.format(), this.locale()));
  protected readonly stacked = computed(() => this.layout() === "stacked");
  protected readonly total = computed(() => this.stacked() && this.series().length > 1);
  /** From and to of every bar; in a stack, values below zero grow down from zero on their own. */
  protected readonly bars = computed(() =>
    this.data().map((d) => {
      let [up, down] = [0, 0];
      return this.series().map((_, s) => {
        const value = d.values[s] ?? 0;
        if (!this.stacked()) return [0, value] as const;
        const from = value < 0 ? down : up;
        if (value < 0) down += value;
        else up += value;
        return [from, from + value] as const;
      });
    }),
  );
  protected readonly all = computed(() => this.bars().flat(2));
  protected readonly ticks = computed(() => niceTicks(Math.min(0, ...this.all()), Math.max(0, ...this.all())));
  protected readonly minMax = computed(() => [this.ticks()[0], this.ticks()[this.ticks().length - 1]]);
  protected readonly points = computed(() =>
    this.data().map((d, i) => ({
      x: ((i + 0.5) / this.data().length) * 100,
      y: 100 - percent(Math.max(0, ...this.bars()[i].flat()), this.minMax()[0], this.minMax()[1]),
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
  protected readonly axisFormatter = axisFormatter;
  protected readonly seriesTone = seriesTone;
}
