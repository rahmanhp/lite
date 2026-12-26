import { Path, Rect } from "react-native-svg";
import { ChartCanvas, ChartFrame, ChartPlot, chartLabels, type ChartCardProps } from "@/lib/chart-parts";
import { formatter, sum, useSeriesColor } from "@/lib/charts";
import { Text } from "./text";

export type SankeyLink = { from: string; to: string; value: number };

export type SankeyChartProps = ChartCardProps & {
  /** The flows. Every name used in `from` or `to` becomes a block. */
  links: SankeyLink[];
  /** Height of the plot. */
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

type Flow = ReturnType<typeof layout>["flows"][number];

/** How far down a flow starts at a place across the plot. */
function yAt(flow: Flow, x: number) {
  const share = (x - flow.x1) / (flow.x2 - flow.x1);
  let [low, high] = [0, 1];
  for (let i = 0; i < 12; i++) {
    const t = (low + high) / 2;
    // The curve bends at the middle, so this is how far across it is at `t`.
    if (1.5 * t * (1 - t) ** 2 + 1.5 * t ** 2 * (1 - t) + t ** 3 < share) low = t;
    else high = t;
  }
  return flow.y1 + (flow.y2 - flow.y1) * (3 * low ** 2 - 2 * low ** 3);
}

/** How an amount splits and joins on its way, such as from traffic source to page to result. */
export function SankeyChart({ links, height = 240, format, locale, labels, ...props }: SankeyChartProps) {
  const words = chartLabels(labels);
  const color = useSeriesColor()(0);
  const write = formatter(format, locale);
  const { nodes, flows } = layout(links);
  const count = nodes.length;

  /** Lit marks: a block lights up its flows, a flow lights up only itself. */
  const lit = (active: number | null, flow: number) => {
    if (active === null) return false;
    if (active >= count) return active - count === flow;
    return flows[flow]!.from === nodes[active]!.name || flows[flow]!.to === nodes[active]!.name;
  };

  return (
    <ChartFrame table={{ columns: [words.name, words.value], rows: links.map((link) => ({ label: `${link.from} → ${link.to}`, cells: [write(link.value)] })) }} {...props}>
      <ChartPlot
        title={props.title}
        hint={words.hint}
        h={height}
        points={[
          ...nodes.map((node) => ({ x: node.x + NODE / 2, y: node.y + node.h / 2, label: node.name, rows: [{ value: write(node.value) }] })),
          ...flows.map((flow) => ({ x: (flow.x1 + flow.x2) / 2, y: (flow.y1 + flow.y2 + flow.h) / 2, label: `${flow.from} → ${flow.to}`, rows: [{ value: write(flow.value) }] })),
        ]}
        hit={(x, y) => {
          // Blocks are thin, so a finger beside one also finds it.
          const node = nodes.findIndex((one) => Math.abs(x - one.x - NODE / 2) < 5 && y >= one.y - 1 && y <= one.y + one.h + 1);
          if (node >= 0) return node;
          const flow = flows.findIndex((one) => x >= one.x1 && x <= one.x2 && y >= yAt(one, x) && y <= yAt(one, x) + one.h);
          return flow < 0 ? -1 : count + flow;
        }}
      >
        {(active, size) => {
          const x = (value: number) => (value / 100) * size.width;
          const y = (value: number) => (value / 100) * size.height;
          return (
            <>
              <ChartCanvas {...size}>
                {flows.map((flow, i) => {
                  const middle = x((flow.x1 + flow.x2) / 2);
                  return (
                    <Path
                      key={i}
                      d={`M${x(flow.x1)} ${y(flow.y1)}C${middle} ${y(flow.y1)} ${middle} ${y(flow.y2)} ${x(flow.x2)} ${y(flow.y2)}V${y(flow.y2 + flow.h)}C${middle} ${y(flow.y2 + flow.h)} ${middle} ${y(flow.y1 + flow.h)} ${x(flow.x1)} ${y(flow.y1 + flow.h)}Z`}
                      fill={color}
                      fillOpacity={lit(active, i) ? 0.45 : 0.2}
                    />
                  );
                })}
                {nodes.map((node, i) => (
                  <Rect key={i} x={x(node.x)} y={y(node.y)} width={x(NODE)} height={y(node.h)} rx={3} fill={color} />
                ))}
              </ChartCanvas>
              {nodes.map((node, i) => (
                <Text
                  key={i}
                  variant="caption"
                  weight="medium"
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.3}
                  style={{ position: "absolute", top: y(node.y + node.h / 2) - 8, ...(node.last ? { right: size.width - x(node.x) + 6 } : { left: x(node.x + NODE) + 6 }) }}
                >
                  {node.name}
                </Text>
              ))}
            </>
          );
        }}
      </ChartPlot>
    </ChartFrame>
  );
}
