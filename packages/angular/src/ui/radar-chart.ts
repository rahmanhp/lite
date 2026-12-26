import { Component, computed, input } from "@angular/core";
import { cn } from "@/lib/cn";
import { Render } from "@/lib/render";
import { type SeriesDatum } from "./area-chart";
import { ChartCard, chartEnd, chartLabels, type ChartLabels, ChartLegend, ChartPlot, chartStart } from "./chart-parts";
import { type ChartFormat, formatter, niceTicks, polar, seriesTone } from "./chart-utils";

const R = 40;

const RINGS = [0.25, 0.5, 0.75, 1];

/** Radar Chart: a few things scored on the same measures, to compare the shape of each. */
@Component({
  selector: "figure[liteRadarChart]",
  imports: [ChartLegend, ChartPlot, Render],
  host: { "data-slot": "radar-chart" },
  template:
    chartStart +
    `

<div liteChartPlot [title]="title()" [hint]="words().hint" [points]="points()" track="xy" class="mx-auto -mb-3 aspect-square w-full max-w-60"><ng-template let-active="active">
<svg viewBox="0 0 100 100" class="size-full overflow-visible">
@for (ring of RINGS; track ring) {<polygon [attr.points]="shape(() => top() * ring)" class="fill-none stroke-line" vector-effect="non-scaling-stroke"></polygon>}
@for (_ of data(); track $index; let i = $index) {<line x1="50" y1="50" [attr.x2]="at(i, top()).x" [attr.y2]="at(i, top()).y" [class]="active === i ? 'stroke-fg-muted' : 'stroke-line'" vector-effect="non-scaling-stroke"></line>}
@for (_ of series(); track $index; let s = $index) {<polygon [attr.points]="shape((i) => data()[i].values[s] ?? 0)" [class]="cn('fill-current stroke-current [fill-opacity:0.1]', seriesTone(s))" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"></polygon>}
</svg>
@for (d of data(); track $index; let i = $index) {<span [class]="cn('absolute text-caption whitespace-nowrap', active === i ? 'text-fg' : 'text-fg-muted')" [style]="{ left: (polar(50, R + 4, i / data().length).x) + '%', top: (polar(50, R + 4, i / data().length).y) + '%', translate: (Math.round((polar(50, R + 4, i / data().length).x - 50) * 10) / 10 > 5 ? '0' : Math.round((polar(50, R + 4, i / data().length).x - 50) * 10) / 10 < -5 ? '-100%' : '-50%') + ' ' + (polar(50, R + 4, i / data().length).y < 30 ? '-80%' : polar(50, R + 4, i / data().length).y > 70 ? '-10%' : '-50%'), }">{{ d.label }}</span>}
@if (active !== null) {
@for (_ of series(); track $index; let s = $index) {<span [class]="cn('absolute size-2 -translate-1/2 rounded-full bg-current ring-2 ring-bg', seriesTone(s))" [style]="{ left: (at(active, data()[active].values[s] ?? 0).x) + '%', top: (at(active, data()[active].values[s] ?? 0).y) + '%' }"></span>}
}
</ng-template></div>
@if (series().length > 1) {<ul liteChartLegend class="justify-center" [items]="series().map((label, s) => ({ label: label, tone: seriesTone(s) }))"></ul>}

` +
    chartEnd,
})
export class RadarChart extends ChartCard {
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  readonly format = input<ChartFormat>();
  readonly locale = input<string>();
  /** Replaces the built-in words. */
  readonly labels = input<Partial<ChartLabels>>();
  /** Up to three series, or the shapes hide each other. */
  readonly series = input.required<string[]>();
  /** Three or more measures, all on the same scale. */
  readonly data = input.required<SeriesDatum[]>();
  /** The value at the edge; by default a round number above the highest one. */
  readonly max = input<number>();
  protected readonly words = computed(() => chartLabels(this.labels()));
  protected readonly write = computed(() => formatter(this.format(), this.locale()));
  protected readonly top = computed(() => this.max() ?? niceTicks(0, Math.max(...this.data().flatMap((d) => d.values))).at(-1)!);
  protected at(i: number, value: number) {
    return polar(50, R * Math.min(1, Math.max(0, value / this.top())), i / this.data().length);
  }
  protected shape(value: (i: number) => number) {
    return this.data()
      .map((_, i) => this.at(i, value(i)))
      .map((p) => `${p.x},${p.y}`)
      .join(" ");
  }
  protected readonly points = computed(() =>
    this.data().map((d, i) => ({
      ...this.at(i, Math.max(...d.values)),
      label: d.label,
      rows: this.series().map((name, s) => ({
        label: this.series().length > 1 ? name : undefined,
        value: this.write()(d.values[s] ?? 0),
        tone: seriesTone(s),
      })),
    })),
  );
  protected readonly table = computed(() => ({
    columns: [this.words().name, ...this.series()],
    rows: this.data().map((d) => ({ label: d.label, cells: this.series().map((_, s) => this.write()(d.values[s] ?? 0)) })),
  }));
  protected readonly RINGS = RINGS;
  protected override readonly cn = cn;
  protected readonly seriesTone = seriesTone;
  protected readonly polar = polar;
  protected readonly R = R;
  protected readonly Math = Math;
}
