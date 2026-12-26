import { Component, computed, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";
import { Render } from "@/lib/render";
import { ChartAxes, ChartBand, ChartCard, chartEnd, ChartGrid, chartLabels, type ChartLabels, ChartPlot, chartStart } from "./chart-parts";
import { axisFormatter, type ChartFormat, formatter, niceTicks, percent, seriesTone } from "./chart-utils";

const LABELS = { min: "Lowest", q1: "Lower quarter", median: "Median", q3: "Upper quarter", max: "Highest", outliers: "Outliers" };

export type BoxDatum = {
  label: string;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  /** Single values far from the rest, drawn as dots. */
  outliers?: number[];
};

/** Box Plot: how values are spread in each group. The box holds the middle half, the line in it is the median. */
@Component({
  selector: "figure[liteBoxPlot]",
  imports: [ChartAxes, ChartBand, ChartGrid, ChartPlot, Render],
  host: { "data-slot": "box-plot" },
  template:
    chartStart +
    `

<div liteChartAxes [ticks]="ticks()" [tickFormat]="axisFormatter(format(), locale(), lowHigh()[1])" [height]="height()" [across]="data().map((d, i) => ({ at: points()[i].x, text: d.label }))">
<div liteChartPlot [title]="title()" [hint]="words().hint" [points]="points()" track="x" class="h-full"><ng-template let-active="active">
@if (active !== null) {
<div liteChartBand [index]="active" [count]="data().length"></div>
}
<lite-chart-grid [ticks]="ticks()" />
@for (d of data(); track $index; let i = $index) {<div [class]="cn('absolute inset-y-0 flex justify-center', seriesTone(0))" [style]="{ left: ((i / data().length) * 100) + '%', width: (100 / data().length) + '%' }">
<span class="absolute w-px bg-current" [style]="{ bottom: at(d.min) + '%', height: (at(d.max) - at(d.min)) + '%' }"></span>
@for (end of [d.min, d.max]; track $index; let e = $index) {<span class="absolute h-px w-3 bg-current" [style]="{ bottom: at(end) + '%' }"></span>}
<span class="absolute w-3/5 max-w-8 rounded-sm bg-bg" [style]="{ bottom: at(d.q1) + '%', height: (at(d.q3) - at(d.q1)) + '%' }">
<span class="block size-full rounded-sm border border-current bg-primary/20"></span>
</span>
<span class="absolute h-0.5 w-3/5 max-w-8 translate-y-1/2 bg-current" [style]="{ bottom: at(d.median) + '%' }"></span>
@for (value of d.outliers; track $index; let o = $index) {<span class="absolute size-1.5 translate-y-1/2 rounded-full border border-current bg-bg" [style]="{ bottom: at(value) + '%' }"></span>}
</div>}
</ng-template></div>
</div>

` +
    chartEnd,
})
export class BoxPlot extends ChartCard {
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  readonly format = input<ChartFormat>();
  readonly locale = input<string>();
  readonly data = input.required<BoxDatum[]>();
  /** Height of the plot in pixels. */
  readonly height = input(220, { transform: numberAttribute });
  readonly labels = input<Partial<ChartLabels & typeof LABELS>>();
  protected readonly words = computed(() => {
    const labels = this.labels();
    return { ...LABELS, ...chartLabels(labels), ...labels };
  });
  protected readonly write = computed(() => formatter(this.format(), this.locale()));
  protected readonly all = computed(() => this.data().flatMap((d) => [d.min, d.max, ...(d.outliers ?? [])]));
  protected readonly ticks = computed(() => niceTicks(Math.min(...this.all()), Math.max(...this.all())));
  protected readonly lowHigh = computed(() => [this.ticks()[0], this.ticks()[this.ticks().length - 1]]);
  protected at(value: number) {
    return percent(value, this.lowHigh()[0], this.lowHigh()[1]);
  }
  protected list(values: number[] = []) {
    return values.map((value) => this.write()(value)).join(", ") || "–";
  }
  protected readonly points = computed(() =>
    this.data().map((d, i) => ({
      x: ((i + 0.5) / this.data().length) * 100,
      y: 100 - this.at(d.max),
      label: d.label,
      rows: [
        { value: this.write()(d.max), label: this.words().max },
        { value: this.write()(d.q3), label: this.words().q3 },
        { value: this.write()(d.median), label: this.words().median },
        { value: this.write()(d.q1), label: this.words().q1 },
        { value: this.write()(d.min), label: this.words().min },
        ...(d.outliers?.length ? [{ value: this.list(d.outliers), label: this.words().outliers }] : []),
      ],
    })),
  );
  protected readonly table = computed(() => ({
    columns: [
      this.words().name,
      this.words().min,
      this.words().q1,
      this.words().median,
      this.words().q3,
      this.words().max,
      this.words().outliers,
    ],
    rows: this.data().map((d) => ({
      label: d.label,
      cells: [...[d.min, d.q1, d.median, d.q3, d.max].map((value) => this.write()(value)), this.list(d.outliers)],
    })),
  }));
  protected readonly axisFormatter = axisFormatter;
  protected override readonly cn = cn;
  protected readonly seriesTone = seriesTone;
}
