import { Component, computed, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";
import { Render } from "@/lib/render";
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
import { axisFormatter, type ChartFormat, formatter, niceTicks, percent, STATUS_TONES } from "./chart-utils";

const LABELS = { open: "Open", high: "High", low: "Low", close: "Close", up: "Up", down: "Down" };

export type Candle = { label: string; open: number; high: number; low: number; close: number };

/** Candlestick Chart: the open, high, low and close of a price per day. Days up are hollow, days down are filled. */
@Component({
  selector: "figure[liteCandlestickChart]",
  imports: [ChartAxes, ChartBand, ChartGrid, ChartLegend, ChartPlot, Render],
  host: { "data-slot": "candlestick-chart" },
  template:
    chartStart +
    `

<div liteChartAxes thin [ticks]="ticks()" [tickFormat]="axisFormatter(format(), locale(), minMax()[1])" [height]="height()" [across]="data().map((d, i) => ({ at: points()[i].x, text: d.label }))">
<div liteChartPlot [title]="title()" [hint]="words().hint" [points]="points()" track="x" class="h-full"><ng-template let-active="active">
@if (active !== null) {
<div liteChartBand [index]="active" [count]="data().length"></div>
}
<lite-chart-grid [ticks]="ticks()" />
@for (d of data(); track $index; let i = $index) {<div [class]="cn('absolute inset-y-0 flex justify-center', d.close >= d.open ? STATUS_TONES.success : STATUS_TONES.danger)" [style]="{ left: ((i / data().length) * 100) + '%', width: (100 / data().length) + '%' }">
<span class="absolute w-px bg-current" [style]="{ bottom: at(d.low) + '%', height: (at(d.high) - at(d.low)) + '%' }"></span>
<span [class]="cn('absolute w-3/5 max-w-3 border border-current', d.close >= d.open ? 'bg-bg' : 'bg-current')" [style]="{ bottom: (at(Math.min(d.open, d.close))) + '%', height: 'max(2px, ' + (Math.abs(at(d.close) - at(d.open))) + '%)' }"></span>
</div>}
</ng-template></div>
</div>
<ul liteChartLegend [items]="[ { label: words().up, tone: cn(STATUS_TONES.success, 'border border-current bg-transparent') }, { label: words().down, tone: STATUS_TONES.danger }, ]"></ul>

` +
    chartEnd,
})
export class CandlestickChart extends ChartCard {
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  readonly format = input<ChartFormat>();
  readonly locale = input<string>();
  readonly data = input.required<Candle[]>();
  /** Height of the plot in pixels. */
  readonly height = input(220, { transform: numberAttribute });
  readonly labels = input<Partial<ChartLabels & typeof LABELS>>();
  protected readonly words = computed(() => {
    const labels = this.labels();
    return { ...LABELS, ...chartLabels(labels), ...labels };
  });
  protected readonly write = computed(() => formatter(this.format(), this.locale()));
  protected readonly ticks = computed(() =>
    niceTicks(Math.min(...this.data().map((d) => d.low)), Math.max(...this.data().map((d) => d.high))),
  );
  protected readonly minMax = computed(() => [this.ticks()[0], this.ticks()[this.ticks().length - 1]]);
  protected at(value: number) {
    return percent(value, this.minMax()[0], this.minMax()[1]);
  }
  protected readonly points = computed(() =>
    this.data().map((d, i) => ({
      x: ((i + 0.5) / this.data().length) * 100,
      y: 100 - this.at(d.high),
      label: d.label,
      rows: [
        { value: this.write()(d.open), label: this.words().open },
        { value: this.write()(d.high), label: this.words().high },
        { value: this.write()(d.low), label: this.words().low },
        { value: this.write()(d.close), label: this.words().close },
      ],
    })),
  );
  protected readonly table = computed(() => ({
    columns: [this.words().name, this.words().open, this.words().high, this.words().low, this.words().close],
    rows: this.data().map((d) => ({ label: d.label, cells: [d.open, d.high, d.low, d.close].map((value) => this.write()(value)) })),
  }));
  protected readonly axisFormatter = axisFormatter;
  protected override readonly cn = cn;
  protected readonly STATUS_TONES = STATUS_TONES;
  protected readonly Math = Math;
}
