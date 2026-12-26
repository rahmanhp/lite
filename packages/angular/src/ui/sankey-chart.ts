import { Component, computed, input, numberAttribute } from "@angular/core";
import { cn } from "@/lib/cn";
import { Render } from "@/lib/render";
import { ChartCard, chartEnd, chartLabels, type ChartLabels, ChartPlot, chartStart } from "./chart-parts";
import { type ChartFormat, formatter, seriesTone, sum } from "./chart-utils";

export type SankeyLink = { from: string; to: string; value: number };

const NODE = 2.5;

const GAP = 7;

function layout(links: SankeyLink[]) {
  const names = [...new Set(links.flatMap((link) => [link.from, link.to]))];
  const depth = new Map(names.map((name) => [name, 0]));
  /* Each pass moves targets one column past their sources; a loop in the data can't go on for ever. */
  for (let pass = 0; pass < names.length; pass++) {
    for (const link of links)
      if (link.from !== link.to) depth.set(link.to, Math.min(names.length - 1, Math.max(depth.get(link.to)!, depth.get(link.from)! + 1)));
  }
  const used = [...new Set(depth.values())].sort((a, b) => a - b);
  const columns = used.map((column) => names.filter((name) => depth.get(name) === column));
  const size = (name: string) =>
    Math.max(sum(links.filter((l) => l.from === name).map((l) => l.value)), sum(links.filter((l) => l.to === name).map((l) => l.value)));
  const scale = Math.min(...columns.map((column) => (100 - GAP * (column.length - 1)) / (sum(column.map(size)) || 1)));

  const nodes = columns.flatMap((column, c) => {
    const heights = column.map((name) => size(name) * scale);
    let y = (100 - sum(heights) - GAP * (column.length - 1)) / 2;
    return column.map((name, i) => {
      const node = {
        name,
        value: size(name),
        x: columns.length > 1 ? (c / (columns.length - 1)) * (100 - NODE) : 0,
        y,
        h: heights[i],
        last: c > 0 && c === columns.length - 1,
      };
      y += heights[i] + GAP;
      return node;
    });
  });

  const find = (name: string) => nodes.find((node) => node.name === name)!;
  const place = (name: string) => nodes.findIndex((node) => node.name === name);
  /* Flows leave and arrive in the order of the blocks at their other end, so they cross as little as possible. */
  const offset = (link: SankeyLink, side: "from" | "to") => {
    const other = side === "from" ? "to" : "from";
    const before = links.filter(
      (l) => l[side] === link[side] && (place(l[other]) - place(link[other]) || links.indexOf(l) - links.indexOf(link)) < 0,
    );
    return find(link[side]).y + sum(before.map((l) => l.value)) * scale;
  };
  const flows = links.map((link) => ({
    ...link,
    h: link.value * scale,
    x1: find(link.from).x + NODE,
    y1: offset(link, "from"),
    x2: find(link.to).x,
    y2: offset(link, "to"),
  }));
  return { nodes, flows };
}

/** Sankey Chart: how an amount splits and joins on its way, such as from traffic source to page to result. */
@Component({
  selector: "figure[liteSankeyChart]",
  imports: [ChartPlot, Render],
  host: { "data-slot": "sankey-chart" },
  template:
    chartStart +
    `

<div [style]="{ height: height() + 'px' }">
<div liteChartPlot [title]="title()" [hint]="words().hint" class="h-full" [points]="[ ...nodesFlows().nodes.map((node) => ({ x: node.x + NODE / 2, y: node.y + node.h / 2, label: node.name, rows: [{ value: write()(node.value) }], })), ...nodesFlows().flows.map((flow) => ({ x: (flow.x1 + flow.x2) / 2, y: (flow.y1 + flow.y2 + flow.h) / 2, label: flow.from + ' → ' + flow.to, rows: [{ value: write()(flow.value) }], })), ]"><ng-template let-active="active">
<svg viewBox="0 0 100 100" preserveAspectRatio="none" [class]="cn('absolute inset-0 size-full', seriesTone(0))">
@for (flow of nodesFlows().flows; track $index; let i = $index) {<path [attr.data-point]="count() + i" [attr.d]="'M' + flow.x1 + ',' + flow.y1 + ' C' + ((flow.x1 + flow.x2) / 2) + ',' + flow.y1 + ' ' + ((flow.x1 + flow.x2) / 2) + ',' + flow.y2 + ' ' + flow.x2 + ',' + flow.y2 + ' V' + (flow.y2 + flow.h) + ' C' + ((flow.x1 + flow.x2) / 2) + ',' + (flow.y2 + flow.h) + ' ' + ((flow.x1 + flow.x2) / 2) + ',' + (flow.y1 + flow.h) + ' ' + flow.x1 + ',' + (flow.y1 + flow.h) + ' Z'" [class]="cn('fill-current transition-opacity', lit(active, i) ? 'opacity-45' : 'opacity-20')"></path>}
</svg>
@for (node of nodesFlows().nodes; track $index; let i = $index) {<span [attr.data-point]="i" [class]="cn('absolute rounded-sm bg-current', seriesTone(0))" [style]="{ left: node.x + '%', top: node.y + '%', width: NODE + '%', height: node.h + '%' }"></span>}
@for (node of nodesFlows().nodes; track $index; let i = $index) {<span [class]="cn('pointer-events-none absolute -translate-y-1/2 px-1.5 text-caption font-medium whitespace-nowrap text-fg', node.last && '-translate-x-full')" [style]="{ left: (node.last ? node.x : node.x + NODE) + '%', top: (node.y + node.h / 2) + '%' }">{{ node.name }}</span>}
</ng-template></div>
</div>

` +
    chartEnd,
})
export class SankeyChart extends ChartCard {
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  readonly format = input<ChartFormat>();
  readonly locale = input<string>();
  /** Replaces the built-in words. */
  readonly labels = input<Partial<ChartLabels>>();
  /** The flows. Every name used in `from` or `to` becomes a block. */
  readonly links = input.required<SankeyLink[]>();
  /** Height of the plot in pixels. */
  readonly height = input(240, { transform: numberAttribute });
  protected readonly words = computed(() => chartLabels(this.labels()));
  protected readonly write = computed(() => formatter(this.format(), this.locale()));
  protected readonly nodesFlows = computed(() => layout(this.links()));
  protected readonly count = computed(() => this.nodesFlows().nodes.length);
  /** Lit marks: a block lights up its flows, a flow lights up only itself. */
  protected lit(active: number | null, flow: number) {
    if (active === null) return false;
    if (active >= this.count()) return active - this.count() === flow;
    return (
      this.nodesFlows().flows[flow].from === this.nodesFlows().nodes[active].name ||
      this.nodesFlows().flows[flow].to === this.nodesFlows().nodes[active].name
    );
  }
  protected readonly table = computed(() => ({
    columns: [this.words().name, this.words().value],
    rows: this.links().map((link) => ({ label: `${link.from} → ${link.to}`, cells: [this.write()(link.value)] })),
  }));
  protected readonly NODE = NODE;
  protected override readonly cn = cn;
  protected readonly seriesTone = seriesTone;
}
