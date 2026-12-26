import { Component, computed, input } from "@angular/core";
import { cn } from "@/lib/cn";
import { Render } from "@/lib/render";
import { ChartCard, chartEnd, chartLabels, type ChartLabels, ChartLegend, ChartPlot, chartStart } from "./chart-parts";
import { type ChartFormat, dim, formatter, polar, seriesTone, sum } from "./chart-utils";

/** A name with one number: a part, a stage, a tile. */
export type ChartItem = { label: string; value: number };

const R = 42;

const C = 2 * Math.PI * R;

const GAP = 1.5;

/** Donut Chart: the parts of one whole, with the total in the middle and every part named beside it. */
@Component({
  selector: "figure[liteDonutChart]",
  imports: [ChartLegend, ChartPlot, Render],
  host: { "data-slot": "donut-chart" },
  template:
    chartStart +
    `

<div class="flex flex-wrap items-center gap-x-6 gap-y-4">
<div liteChartPlot [title]="title()" [hint]="words().hint" [points]="points()" class="mx-auto size-40 shrink-0 rounded-full"><ng-template let-active="active">
<svg viewBox="0 0 100 100" class="size-full -rotate-90">
@for (part of parts(); track $index; let i = $index) {<circle [attr.data-point]="i" cx="50" cy="50" [attr.r]="R" [class]="cn('fill-none stroke-current transition-opacity [pointer-events:stroke]', seriesTone(i), dim(active, i))" stroke-width="12" [attr.stroke-dasharray]="(Math.max(0, part.share * C - (part.share < 1 ? GAP : 0))) + ' ' + C" [attr.stroke-dashoffset]="-part.start * C"></circle>}
</svg>
<span class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
<span class="text-h3 text-fg">{{ write()(total()) }}</span>
<span class="text-caption text-fg-muted">{{ centerLabel() ?? words().total }}</span>
</span>
</ng-template></div>
<ul liteChartLegend class="min-w-32 flex-1 flex-col flex-nowrap" [items]="parts().map((part, i) => ({ label: part.label, tone: seriesTone(i), value: share()(part.share) }))"></ul>
</div>

` +
    chartEnd,
})
export class DonutChart extends ChartCard {
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  readonly format = input<ChartFormat>();
  readonly locale = input<string>();
  /** Replaces the built-in words. */
  readonly labels = input<Partial<ChartLabels>>();
  /** Up to five parts; combine the rest into "Other". */
  readonly data = input.required<ChartItem[]>();
  /** The words under the total in the middle. */
  readonly centerLabel = input<string>();
  protected readonly words = computed(() => chartLabels(this.labels()));
  protected readonly write = computed(() => formatter(this.format(), this.locale()));
  protected readonly share = computed(() => formatter({ style: "percent" }, this.locale()));
  protected readonly total = computed(() => sum(this.data().map((d) => d.value)));
  protected readonly parts = computed(() =>
    this.data().map((d, i) => ({
      ...d,
      share: this.total() ? d.value / this.total() : 0,
      start: this.total()
        ? sum(
            this.data()
              .slice(0, i)
              .map((p) => p.value),
          ) / this.total()
        : 0,
    })),
  );
  protected readonly points = computed(() =>
    this.parts().map((part) => ({
      ...polar(50, R, part.start + part.share / 2),
      label: part.label,
      rows: [{ value: this.write()(part.value), label: this.share()(part.share) }],
    })),
  );
  protected readonly table = computed(() => ({
    columns: [this.words().name, this.words().value, "%"],
    rows: this.parts().map((part) => ({ label: part.label, cells: [this.write()(part.value), this.share()(part.share)] })),
  }));
  protected readonly R = R;
  protected override readonly cn = cn;
  protected readonly seriesTone = seriesTone;
  protected readonly dim = dim;
  protected readonly Math = Math;
  protected readonly C = C;
  protected readonly GAP = GAP;
}
