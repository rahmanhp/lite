import { ChartFrame, ChartPlot, chartLabels, type ChartCardProps } from "@/lib/chart-parts";
import { dim, formatter, sum } from "@/lib/charts";
import { Box } from "./box";
import type { ChartItem } from "./donut-chart";
import { Text } from "./text";

export type TreemapProps = ChartCardProps & {
  data: ChartItem[];
  /** Height of the plot. */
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
const WIDTH = 320;

/** Many parts of one whole as tiles, the largest first, when a donut would have too many. */
export function Treemap({ data, height = 240, format, locale, labels, ...props }: TreemapProps) {
  const words = chartLabels(labels);
  const write = formatter(format, locale);
  const share = formatter({ style: "percent", maximumFractionDigits: 1 }, locale);
  const items = data.filter((d) => d.value > 0).sort((a, b) => b.value - a.value);
  const total = sum(items.map((item) => item.value));
  const tiles = layout(items, WIDTH, height);

  return (
    <ChartFrame table={{ columns: [words.name, words.value, "%"], rows: items.map((item) => ({ label: item.label, cells: [write(item.value), share(item.value / total)] })) }} {...props}>
      <ChartPlot
        title={props.title}
        hint={words.hint}
        h={height}
        points={tiles.map((tile) => ({
          x: ((tile.x + tile.w / 2) / WIDTH) * 100,
          y: ((tile.y + tile.h / 2) / height) * 100,
          label: tile.label,
          rows: [{ value: write(tile.value), label: share(tile.value / total) }],
        }))}
        hit={(left, top) => {
          const [x, y] = [(left / 100) * WIDTH, (top / 100) * height];
          return tiles.findIndex((tile) => x >= tile.x && x < tile.x + tile.w && y >= tile.y && y < tile.y + tile.h);
        }}
      >
        {(active, size) =>
          tiles.map((tile, i) => {
            const scale = size.width / WIDTH;
            const width = tile.w * scale;
            // A tile too small for its words stays empty: a tap says what it is.
            const named = tile.h >= 28 && width >= tile.label.length * 7 + 16;
            return (
              <Box key={i} p={0.25} w={width} h={tile.h} style={{ position: "absolute", left: tile.x * scale, top: tile.y, opacity: dim(active, i) }}>
                <Box flex bg="primary" radius="sm" px={2} pt={1.5} style={{ overflow: "hidden" }}>
                  {named && (
                    <Text variant="caption" weight="medium" color="primaryFg" truncate maxFontSizeMultiplier={1.3}>
                      {tile.label}
                    </Text>
                  )}
                  {named && tile.h >= 46 && width >= 56 && (
                    <Text variant="caption" color="primaryFg" tabular maxFontSizeMultiplier={1.3}>
                      {share(tile.value / total)}
                    </Text>
                  )}
                </Box>
              </Box>
            );
          })
        }
      </ChartPlot>
    </ChartFrame>
  );
}
