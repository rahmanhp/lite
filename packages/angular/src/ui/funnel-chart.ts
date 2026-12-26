import { Component, computed, input } from "@angular/core";
import { cn } from "@/lib/cn";
import { Render } from "@/lib/render";
import { ChartCard, chartEnd, chartLabels, type ChartLabels, ChartPlot, chartStart } from "./chart-parts";
import { type ChartFormat, dim, formatter, seriesTone } from "./chart-utils";
import { type ChartItem } from "./donut-chart";

const LABELS = { ofFirst: "of all", ofPrevious: "of the step before" };

/** Funnel Chart: how many people are left at every step, and where most of them stop. */
@Component({
  selector: "figure[liteFunnelChart]",
  imports: [ChartPlot, Render],
  host: { "data-slot": "funnel-chart" },
  template:
    chartStart +
    `

<div liteChartPlot [title]="title()" [hint]="words().hint" track="y" class="flex flex-col gap-0.5" [points]="steps().map((step, i) => ({ x: 50, y: ((i + 0.5) / steps().length) * 100, label: step.label, rows: [ { value: write()(step.value) }, { value: step.ofFirst, label: words().ofFirst }, ...(i > 0 ? [{ value: step.ofPrevious, label: words().ofPrevious }] : []), ], }))"><ng-template let-active="active">
@for (step of steps(); track $index; let i = $index) {<div [attr.data-point]="i" [class]="cn('grid h-11 grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] items-center gap-2 text-caption transition-opacity', dim(active, i))">
<span class="text-fg-muted">{{ step.label }}</span>
<svg viewBox="0 0 100 100" preserveAspectRatio="none" [class]="cn('size-full', seriesTone(0))">
<polygon [attr.points]="(50 - step.width / 2) + ',0 ' + (50 + step.width / 2) + ',0 ' + (50 + step.next / 2) + ',100 ' + (50 - step.next / 2) + ',100'" class="fill-current"></polygon>
</svg>
<span class="text-right">
<span class="font-semibold text-fg tabular-nums">{{ write()(step.value) }}</span>
<span class="block text-fg-muted tabular-nums">{{ step.ofFirst }}</span>
</span>
</div>}
</ng-template></div>

` +
    chartEnd,
})
export class FunnelChart extends ChartCard {
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  readonly format = input<ChartFormat>();
  readonly locale = input<string>();
  /** The steps in order, the largest first. */
  readonly data = input.required<ChartItem[]>();
  readonly labels = input<Partial<ChartLabels & typeof LABELS>>();
  protected readonly words = computed(() => {
    const labels = this.labels();
    return { ...LABELS, ...chartLabels(labels), ...labels };
  });
  protected readonly write = computed(() => formatter(this.format(), this.locale()));
  protected readonly share = computed(() => formatter({ style: "percent" }, this.locale()));
  protected readonly first = computed(() => this.data()[0]?.value || 1);
  protected readonly steps = computed(() =>
    this.data().map((d, i) => ({
      ...d,
      width: (d.value / this.first()) * 100,
      next: ((this.data()[i + 1]?.value ?? d.value) / this.first()) * 100,
      ofFirst: this.share()(d.value / this.first()),
      ofPrevious: i > 0 && this.data()[i - 1].value > 0 ? this.share()(d.value / this.data()[i - 1].value) : "–",
    })),
  );
  protected readonly table = computed(() => ({
    columns: [this.words().name, this.words().value, `% ${this.words().ofFirst}`, `% ${this.words().ofPrevious}`],
    rows: this.steps().map((step) => ({ label: step.label, cells: [this.write()(step.value), step.ofFirst, step.ofPrevious] })),
  }));
  protected override readonly cn = cn;
  protected readonly dim = dim;
  protected readonly seriesTone = seriesTone;
}
