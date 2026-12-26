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
import { axisFormatter, type ChartFormat, formatter, niceTicks, percent, seriesTone, STATUS_TONES } from "./chart-utils";

const LABELS = { up: "Increase", down: "Decrease", balance: "Balance" };

export type WaterfallStep = {
  label: string;
  /** A change, up or down. For a total it is left out, or it sets the balance, such as the opening one. */
  value?: number;
  /** Draws the balance so far as a full bar. */
  total?: boolean;
};

type Step = { label: string; total: boolean; from: number; to: number; up: boolean; tone: string };

/** Waterfall Chart: how a number got from its start to its end, one gain or loss at a time. */
@Component({
  selector: "figure[liteWaterfallChart]",
  imports: [ChartAxes, ChartBand, ChartGrid, ChartLegend, ChartPlot, Render],
  host: { "data-slot": "waterfall-chart" },
  template:
    chartStart +
    `

<div liteChartAxes [ticks]="ticks()" [tickFormat]="axisFormatter(format(), locale(), minMax()[1])" [height]="height()" [across]="steps().map((step, i) => ({ at: points()[i].x, text: step.label }))">
<div liteChartPlot [title]="title()" [hint]="words().hint" [points]="points()" track="x" class="h-full"><ng-template let-active="active">
@if (active !== null) {
<div liteChartBand [index]="active" [count]="steps().length"></div>
}
<lite-chart-grid [ticks]="ticks()" />
@for (step of steps(); track $index; let i = $index) {<div class="absolute inset-y-0 flex justify-center" [style]="{ left: ((i / steps().length) * 100) + '%', width: (100 / steps().length) + '%' }">
@if (i < steps().length - 1) {<span class="absolute left-1/2 h-px w-full bg-fg-subtle" [style]="{ bottom: at(step.to) + '%' }"></span>}
<span data-slot="bar" [class]="cn('absolute w-3/5 max-w-6 bg-current', step.tone, step.up ? 'rounded-t-sm' : 'rounded-b-sm')" [style]="{ bottom: (at(Math.min(step.from, step.to))) + '%', height: 'max(2px, ' + (Math.abs(at(step.to) - at(step.from))) + '%)' }"></span>
</div>}
</ng-template></div>
</div>
<ul liteChartLegend [items]="[ { label: words().total, tone: seriesTone(0) }, { label: words().up, tone: STATUS_TONES.success }, { label: words().down, tone: STATUS_TONES.danger }, ]"></ul>

` +
    chartEnd,
})
export class WaterfallChart extends ChartCard {
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  readonly format = input<ChartFormat>();
  readonly locale = input<string>();
  readonly data = input.required<WaterfallStep[]>();
  /** Height of the plot in pixels. */
  readonly height = input(200, { transform: numberAttribute });
  readonly labels = input<Partial<ChartLabels & typeof LABELS>>();
  protected readonly words = computed(() => {
    const labels = this.labels();
    return { ...LABELS, ...chartLabels(labels), ...labels };
  });
  protected readonly write = computed(() => formatter(this.format(), this.locale()));
  protected change(value: number) {
    return value > 0 ? `+${this.write()(value)}` : this.write()(value);
  }
  protected readonly steps = computed(() =>
    this.data().reduce<Step[]>((done, d) => {
      const before = done.at(-1)?.to ?? 0;
      const from = d.total ? 0 : before;
      const to = d.total ? (d.value ?? before) : before + (d.value ?? 0);
      const up = to >= from;
      const tone = d.total ? seriesTone(0) : up ? STATUS_TONES.success : STATUS_TONES.danger;
      return [...done, { label: d.label, total: !!d.total, from, to, up, tone }];
    }, []),
  );
  protected readonly all = computed(() => this.steps().flatMap((step) => [step.from, step.to]));
  protected readonly ticks = computed(() => niceTicks(Math.min(0, ...this.all()), Math.max(0, ...this.all())));
  protected readonly minMax = computed(() => [this.ticks()[0], this.ticks()[this.ticks().length - 1]]);
  protected at(value: number) {
    return percent(value, this.minMax()[0], this.minMax()[1]);
  }
  protected text(step: Step) {
    return step.total ? this.write()(step.to) : this.change(step.to - step.from);
  }
  protected readonly points = computed(() =>
    this.steps().map((step, i) => ({
      x: ((i + 0.5) / this.steps().length) * 100,
      y: 100 - this.at(Math.max(step.from, step.to)),
      label: step.label,
      rows: [
        { value: this.text(step), tone: step.tone },
        ...(step.total ? [] : [{ value: this.write()(step.to), label: this.words().balance }]),
      ],
    })),
  );
  protected readonly table = computed(() => ({
    columns: [this.words().name, this.words().value, this.words().balance],
    rows: this.steps().map((step) => ({ label: step.label, cells: [this.text(step), this.write()(step.to)] })),
  }));
  protected readonly axisFormatter = axisFormatter;
  protected override readonly cn = cn;
  protected readonly Math = Math;
  protected readonly seriesTone = seriesTone;
  protected readonly STATUS_TONES = STATUS_TONES;
}
