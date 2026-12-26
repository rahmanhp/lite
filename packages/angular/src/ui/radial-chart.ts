import { Component, computed, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";
import { Render } from "@/lib/render";
import { ChartCard, chartEnd, chartLabels, type ChartLabels, ChartLegend, ChartPlot, chartStart } from "./chart-parts";
import { type ChartFormat, dim, formatter, polar, seriesTone } from "./chart-utils";
import { type ChartItem } from "./donut-chart";

const OUTER = 45;

const STEP = 11;

const WIDTH = 7;

/** Radial Chart: a few values against the same whole, each as its own ring. */
@Component({
  selector: "figure[liteRadialChart]",
  imports: [ChartLegend, ChartPlot, Render],
  host: { "data-slot": "radial-chart" },
  template:
    chartStart +
    `

<div class="flex flex-wrap items-center gap-x-6 gap-y-4">
<div liteChartPlot [title]="title()" [hint]="words().hint" [points]="rings().map((ring) => ({ ...polar(50, ring.radius, ring.share), label: ring.label, rows: [{ value: write()(ring.value) }] }))" class="mx-auto size-40 shrink-0 rounded-full"><ng-template let-active="active">
<svg viewBox="0 0 100 100" class="size-full -rotate-90">
@for (ring of rings(); track $index; let i = $index) {<g [attr.data-point]="i" [attr.stroke-width]="WIDTH" [class]="cn('transition-opacity [pointer-events:stroke]', seriesTone(i), dim(active, i))">
<circle cx="50" cy="50" [attr.r]="ring.radius" class="fill-none stroke-current opacity-15"></circle>
@if (ring.share > 0) {<circle cx="50" cy="50" [attr.r]="ring.radius" class="fill-none stroke-current" stroke-linecap="round" [attr.stroke-dasharray]="ring.share === 1 ? undefined : (ring.share * (2 * Math.PI * ring.radius)) + ' ' + (2 * Math.PI * ring.radius)"></circle>}
</g>}
</svg>
</ng-template></div>
<ul liteChartLegend class="min-w-32 flex-1 flex-col flex-nowrap" [items]="data().map((d, i) => ({ label: d.label, tone: seriesTone(i), value: write()(d.value) }))"></ul>
</div>

` +
    chartEnd,
})
export class RadialChart extends ChartCard {
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  readonly format = input<ChartFormat>();
  readonly locale = input<string>();
  /** Replaces the built-in words. */
  readonly labels = input<Partial<ChartLabels>>();
  /** Up to four rings, the first one outside. */
  readonly data = input.required<ChartItem[]>();
  /** The value of a full ring. */
  readonly max = input(100, { transform: numberAttribute });
  protected readonly words = computed(() => chartLabels(this.labels()));
  protected readonly write = computed(() => formatter(this.format(), this.locale()));
  protected readonly rings = computed(() =>
    this.data().map((d, i) => ({ ...d, radius: OUTER - i * STEP, share: Math.min(1, Math.max(0, d.value / this.max())) })),
  );
  protected readonly table = computed(() => ({
    columns: [this.words().name, this.words().value],
    rows: this.data().map((d) => ({ label: d.label, cells: [this.write()(d.value)] })),
  }));
  protected readonly polar = polar;
  protected readonly WIDTH = WIDTH;
  protected override readonly cn = cn;
  protected readonly seriesTone = seriesTone;
  protected readonly dim = dim;
  protected readonly Math = Math;
}
