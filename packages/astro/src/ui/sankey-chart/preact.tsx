/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import { chartLabels } from "../chart-parts/chart-parts";
import { type ChartCardProps, ChartFrame, ChartPlot } from "../chart-parts/preact";
import { formatter, seriesTone } from "../chart-utils/chart-utils";
import { layout, NODE, type SankeyLink } from "./sankey-chart";

export type SankeyChartProps = ChartCardProps & {
  /** The flows. Every name used in `from` or `to` becomes a block. */
  links: SankeyLink[];
  /** Height of the plot in pixels. */
  height?: number;
};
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
