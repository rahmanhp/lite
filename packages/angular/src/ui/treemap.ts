import { Component, computed, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";
import { Render } from "@/lib/render";
import { ChartCard, chartEnd, chartLabels, type ChartLabels, ChartPlot, chartStart } from "./chart-parts";
import { type ChartFormat, dim, formatter, sum } from "./chart-utils";
import { type ChartItem } from "./donut-chart";

type Tile = ChartItem & { x: number; y: number; w: number; h: number };

/** Lays the tiles out in rows that keep each one close to a square (squarified treemap), in a box of `width` × `height`. */
function layout(items: ChartItem[], width: number, height: number): Tile[] {
  const total = sum(items.map((item) => item.value));
  if (!total) return [];
  const area = (width * height) / total;
  const tiles: Tile[] = [];
  let box = { x: 0, y: 0, w: width, h: height };
  let rest = items;

  while (rest.length) {
    const side = Math.min(box.w, box.h);
    /** The least square tile when the first `count` items share the short side. */
    const worst = (count: number) => {
      const areas = rest.slice(0, count).map((item) => item.value * area);
      const depth = sum(areas) / side;
      return Math.max(...areas.map((size) => Math.max((depth * depth) / size, size / (depth * depth))));
    };
    let count = 1;
    while (count < rest.length && worst(count + 1) <= worst(count)) count++;

    const row = rest.slice(0, count);
    const depth = (sum(row.map((item) => item.value)) * area) / side;
    let along = 0;
    for (const item of row) {
      const size = (item.value * area) / depth;
      tiles.push(
        box.w >= box.h
          ? { ...item, x: box.x, y: box.y + along, w: depth, h: size }
          : { ...item, x: box.x + along, y: box.y, w: size, h: depth },
      );
      along += size;
    }
    box = box.w >= box.h ? { ...box, x: box.x + depth, w: box.w - depth } : { ...box, y: box.y + depth, h: box.h - depth };
    rest = rest.slice(count);
  }
  return tiles;
}

/** The layout is made for a plot this wide; the tiles stretch with the card. */
const WIDTH = 360;

/** Treemap: many parts of one whole as tiles, the largest first, when a donut would have too many. */
@Component({
  selector: "figure[liteTreemap]",
  imports: [ChartPlot, Render],
  host: { "data-slot": "treemap" },
  template:
    chartStart +
    `

<div [style]="{ height: height() + 'px' }">
<div liteChartPlot [title]="title()" [hint]="words().hint" class="h-full" [points]="tiles().map((tile) => ({ x: ((tile.x + tile.w / 2) / WIDTH) * 100, y: ((tile.y + tile.h / 2) / height()) * 100, label: tile.label, rows: [{ value: write()(tile.value), label: share()(tile.value / total()) }], }))"><ng-template let-active="active">
@for (tile of tiles(); track $index; let i = $index) {<span [attr.data-point]="i" [class]="cn('absolute p-px transition-opacity', dim(active, i))" [style]="{ left: ((tile.x / WIDTH) * 100) + '%', top: ((tile.y / height()) * 100) + '%', width: ((tile.w / WIDTH) * 100) + '%', height: ((tile.h / height()) * 100) + '%', }">
<span class="@container flex size-full flex-col overflow-hidden rounded-sm bg-primary text-caption text-primary-fg">
<!-- A tile too small for its words stays empty: the tooltip and the table say what it is. -->
@if (tile.h >= 28 && tile.w >= tile.label.length * 7 + 16) {<span class="hidden truncate px-2 pt-1.5 font-medium @min-[3.5rem]:block">{{ tile.label }}</span>}
@if (tile.h >= 46 && tile.w >= 56) {<span class="hidden px-2 tabular-nums @min-[3.5rem]:block">{{ share()(tile.value / total()) }}</span>}
</span>
</span>}
</ng-template></div>
</div>

` +
    chartEnd,
})
export class Treemap extends ChartCard {
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  readonly format = input<ChartFormat>();
  readonly locale = input<string>();
  /** Replaces the built-in words. */
  readonly labels = input<Partial<ChartLabels>>();
  readonly data = input.required<ChartItem[]>();
  /** Height of the plot in pixels. */
  readonly height = input(220, { transform: numberAttribute });
  protected readonly words = computed(() => chartLabels(this.labels()));
  protected readonly write = computed(() => formatter(this.format(), this.locale()));
  protected readonly share = computed(() => formatter({ style: "percent", maximumFractionDigits: 1 }, this.locale()));
  protected readonly items = computed(() =>
    this.data()
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value),
  );
  protected readonly total = computed(() => sum(this.items().map((item) => item.value)));
  protected readonly tiles = computed(() => layout(this.items(), WIDTH, this.height()));
  protected readonly table = computed(() => ({
    columns: [this.words().name, this.words().value, "%"],
    rows: this.items().map((item) => ({ label: item.label, cells: [this.write()(item.value), this.share()(item.value / this.total())] })),
  }));
  protected readonly WIDTH = WIDTH;
  protected override readonly cn = cn;
  protected readonly dim = dim;
}
