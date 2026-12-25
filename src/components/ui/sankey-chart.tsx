"use client";

import { cn } from "@/lib/cn";
import { ChartFrame, ChartPlot, chartLabels, type ChartCardProps } from "./chart-parts";
import { formatter, seriesTone, sum } from "./chart-utils";

export type SankeyLink = { from: string; to: string; value: number };

export type SankeyChartProps = ChartCardProps & {
  /** The flows. Every name used in `from` or `to` becomes a block. */
  links: SankeyLink[];
  /** Height of the plot in pixels. */
  height?: number;
};

const NODE = 2.5;
const GAP = 7;

function layout(links: SankeyLink[]) {
  const names = [...new Set(links.flatMap((link) => [link.from, link.to]))];
  const depth = new Map(names.map((name) => [name, 0]));
  /* Each pass moves targets one column past their sources; a loop in the data can't go on for ever. */
  for (let pass = 0; pass < names.length; pass++) {
    for (const link of links) if (link.from !== link.to) depth.set(link.to, Math.min(names.length - 1, Math.max(depth.get(link.to)!, depth.get(link.from)! + 1)));
  }
  const used = [...new Set(depth.values())].sort((a, b) => a - b);
  const columns = used.map((column) => names.filter((name) => depth.get(name) === column));
  const size = (name: string) => Math.max(sum(links.filter((l) => l.from === name).map((l) => l.value)), sum(links.filter((l) => l.to === name).map((l) => l.value)));
  const scale = Math.min(...columns.map((column) => (100 - GAP * (column.length - 1)) / (sum(column.map(size)) || 1)));

  const nodes = columns.flatMap((column, c) => {
    const heights = column.map((name) => size(name) * scale);
    let y = (100 - sum(heights) - GAP * (column.length - 1)) / 2;
    return column.map((name, i) => {
      const node = { name, value: size(name), x: columns.length > 1 ? (c / (columns.length - 1)) * (100 - NODE) : 0, y, h: heights[i], last: c > 0 && c === columns.length - 1 };
      y += heights[i] + GAP;
      return node;
    });
  });

  const find = (name: string) => nodes.find((node) => node.name === name)!;
  const place = (name: string) => nodes.findIndex((node) => node.name === name);
  /* Flows leave and arrive in the order of the blocks at their other end, so they cross as little as possible. */
  const offset = (link: SankeyLink, side: "from" | "to") => {
    const other = side === "from" ? "to" : "from";
    const before = links.filter((l) => l[side] === link[side] && (place(l[other]) - place(link[other]) || links.indexOf(l) - links.indexOf(link)) < 0);
    return find(link[side]).y + sum(before.map((l) => l.value)) * scale;
  };
  const flows = links.map((link) => ({ ...link, h: link.value * scale, x1: find(link.from).x + NODE, y1: offset(link, "from"), x2: find(link.to).x, y2: offset(link, "to") }));
  return { nodes, flows };
}

/** Sankey Chart: how an amount splits and joins on its way, such as from traffic source to page to result. */
export function SankeyChart({ links, height = 240, format, locale, labels, ...props }: SankeyChartProps) {
  const words = chartLabels(labels);
  const write = formatter(format, locale);
  const { nodes, flows } = layout(links);
  const count = nodes.length;

  /** Lit marks: a block lights up its flows, a flow lights up only itself. */
  const lit = (active: number | null, flow: number) => {
    if (active === null) return false;
    if (active >= count) return active - count === flow;
    return flows[flow].from === nodes[active].name || flows[flow].to === nodes[active].name;
  };

  return (
    <ChartFrame
      data-slot="sankey-chart"
      table={{ columns: [words.name, words.value], rows: links.map((link) => ({ label: `${link.from} → ${link.to}`, cells: [write(link.value)] })) }}
      {...props}
    >
      <div style={{ height }}>
        <ChartPlot
          title={props.title}
          hint={words.hint}
          className="h-full"
          points={[
            ...nodes.map((node) => ({ x: node.x + NODE / 2, y: node.y + node.h / 2, label: node.name, rows: [{ value: write(node.value) }] })),
            ...flows.map((flow) => ({ x: (flow.x1 + flow.x2) / 2, y: (flow.y1 + flow.y2 + flow.h) / 2, label: `${flow.from} → ${flow.to}`, rows: [{ value: write(flow.value) }] })),
          ]}
        >
          {(active) => (
            <>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={cn("absolute inset-0 size-full", seriesTone(0))}>
                {flows.map((flow, i) => {
                  const middle = (flow.x1 + flow.x2) / 2;
                  return (
                    <path
                      key={i}
                      data-point={count + i}
                      d={`M${flow.x1},${flow.y1} C${middle},${flow.y1} ${middle},${flow.y2} ${flow.x2},${flow.y2} V${flow.y2 + flow.h} C${middle},${flow.y2 + flow.h} ${middle},${flow.y1 + flow.h} ${flow.x1},${flow.y1 + flow.h} Z`}
                      className={cn("fill-current transition-opacity", lit(active, i) ? "opacity-45" : "opacity-20")}
                    />
                  );
                })}
              </svg>
              {nodes.map((node, i) => (
                <span key={i} data-point={i} className={cn("absolute rounded-sm bg-current", seriesTone(0))} style={{ left: `${node.x}%`, top: `${node.y}%`, width: `${NODE}%`, height: `${node.h}%` }} />
              ))}
              {nodes.map((node, i) => (
                <span
                  key={i}
                  className={cn("pointer-events-none absolute -translate-y-1/2 px-1.5 text-caption font-medium whitespace-nowrap text-fg", node.last && "-translate-x-full")}
                  style={{ left: `${node.last ? node.x : node.x + NODE}%`, top: `${node.y + node.h / 2}%` }}
                >
                  {node.name}
                </span>
              ))}
            </>
          )}
        </ChartPlot>
      </div>
    </ChartFrame>
  );
}
