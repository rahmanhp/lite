"use client";

import { cn } from "@/lib/cn";
import { ChartFrame, ChartPlot, chartLabels, type ChartCardProps } from "./chart-parts";
import { dim, formatter, sum } from "./chart-utils";
import type { ChartItem } from "./donut-chart";

export type TreemapProps = ChartCardProps & {
  data: ChartItem[];
  /** Height of the plot in pixels. */
  height?: number;
};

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
      tiles.push(box.w >= box.h ? { ...item, x: box.x, y: box.y + along, w: depth, h: size } : { ...item, x: box.x + along, y: box.y, w: size, h: depth });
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
export function Treemap({ data, height = 220, format, locale, labels, ...props }: TreemapProps) {
  const words = chartLabels(labels);
  const write = formatter(format, locale);
  const share = formatter({ style: "percent", maximumFractionDigits: 1 }, locale);
  const items = data.filter((d) => d.value > 0).sort((a, b) => b.value - a.value);
  const total = sum(items.map((item) => item.value));
  const tiles = layout(items, WIDTH, height);

  return (
    <ChartFrame
      data-slot="treemap"
      table={{ columns: [words.name, words.value, "%"], rows: items.map((item) => ({ label: item.label, cells: [write(item.value), share(item.value / total)] })) }}
      {...props}
    >
      <div style={{ height }}>
        <ChartPlot
          title={props.title}
          hint={words.hint}
          className="h-full"
          points={tiles.map((tile) => ({
            x: ((tile.x + tile.w / 2) / WIDTH) * 100,
            y: ((tile.y + tile.h / 2) / height) * 100,
            label: tile.label,
            rows: [{ value: write(tile.value), label: share(tile.value / total) }],
          }))}
        >
          {(active) =>
            tiles.map((tile, i) => (
              <span
                key={i}
                data-point={i}
                className={cn("absolute p-px transition-opacity", dim(active, i))}
                style={{ left: `${(tile.x / WIDTH) * 100}%`, top: `${(tile.y / height) * 100}%`, width: `${(tile.w / WIDTH) * 100}%`, height: `${(tile.h / height) * 100}%` }}
              >
                <span className="@container flex size-full flex-col overflow-hidden rounded-sm bg-primary text-caption text-primary-fg">
                  {/* A tile too small for its words stays empty: the tooltip and the table say what it is. */}
                  {tile.h >= 28 && tile.w >= tile.label.length * 7 + 16 && <span className="hidden truncate px-2 pt-1.5 font-medium @min-[3.5rem]:block">{tile.label}</span>}
                  {tile.h >= 46 && tile.w >= 56 && <span className="hidden px-2 tabular-nums @min-[3.5rem]:block">{share(tile.value / total)}</span>}
                </span>
              </span>
            ))
          }
        </ChartPlot>
      </div>
    </ChartFrame>
  );
}
