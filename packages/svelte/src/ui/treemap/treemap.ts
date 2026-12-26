import type { ChartCardProps } from "../chart-parts";
import { sum } from "../chart-utils";
import type { ChartItem } from "../donut-chart";

export type TreemapProps = ChartCardProps & {
  data: ChartItem[];
  /** Height of the plot in pixels. */
  height?: number;
};

export type Tile = ChartItem & { x: number; y: number; w: number; h: number };

/** Lays the tiles out in rows that keep each one close to a square (squarified treemap), in a box of `width` × `height`. */
export function layout(items: ChartItem[], width: number, height: number): Tile[] {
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
export const WIDTH = 360;
