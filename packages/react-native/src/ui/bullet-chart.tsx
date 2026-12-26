import { ChartFrame, ChartPlot, chartLabels, type ChartCardProps, type ChartLabels } from "@/lib/chart-parts";
import { formatter, percent, useSeriesColor } from "@/lib/charts";
import type { Color } from "@/lib/theme";
import { Box } from "./box";
import { Text } from "./text";

const LABELS = { target: "Target" };

export type BulletItem = {
  label: string;
  value: number;
  target?: number;
  /** The end of the row; by default the highest of value, target and ranges. */
  max?: number;
  /** Ends of the shaded ranges behind the bar, from low to high, such as poor and fair. */
  ranges?: number[];
};

export type BulletChartProps = Omit<ChartCardProps, "labels"> & {
  data: BulletItem[];
  labels?: Partial<ChartLabels & typeof LABELS>;
};

/** Range shades, the darkest for the lowest range. */
const SHADES: Color[] = ["lineStrong", "line", "muted"];

/** A value against its target in one thin row, with ranges behind it, for a list of goals. */
export function BulletChart({ data, format, locale, labels, ...props }: BulletChartProps) {
  const words = { ...LABELS, ...chartLabels(labels), ...labels };
  const color = useSeriesColor()(0);
  const write = formatter(format, locale);
  const rows = data.map((d) => {
    const max = d.max ?? Math.max(d.value, d.target ?? 0, ...(d.ranges ?? []));
    return { ...d, max, ends: [...(d.ranges ?? []).filter((end) => end < max), max], at: (value: number) => Math.min(100, Math.max(0, percent(value, 0, max))) };
  });

  return (
    <ChartFrame
      table={{ columns: [words.name, words.value, words.target], rows: data.map((d) => ({ label: d.label, cells: [write(d.value), d.target === undefined ? "–" : write(d.target)] })) }}
      {...props}
    >
      <ChartPlot
        title={props.title}
        hint={words.hint}
        track="y"
        style={{ minHeight: rows.length * 56 }}
        points={rows.map((row, i) => ({
          x: row.at(row.value),
          y: ((i + 0.5) / rows.length) * 100,
          label: row.label,
          rows: [{ value: write(row.value), color }, ...(row.target === undefined ? [] : [{ value: write(row.target), label: words.target }])],
        }))}
      >
        {(_, { width }) =>
          rows.map((row, i) => (
            <Box key={i} gap={1.5} py={2}>
              <Box row align="baseline" justify="between" gap={3}>
                <Text variant="caption" color="fgMuted">
                  {row.label}
                </Text>
                <Text variant="caption" weight="semibold" tabular>
                  {write(row.value)}
                </Text>
              </Box>
              <Box h={20} justify="center">
                {/* The widest range first, so the shorter ones lie on top of it. */}
                {row.ends
                  .map((end, r) => (
                    <Box key={r} bg={SHADES[Math.max(0, SHADES.length - row.ends.length + r)]} radius="sm" h={20} w={(row.at(end) / 100) * width} style={{ position: "absolute", left: 0, top: 0 }} />
                  ))
                  .reverse()}
                <Box h={8} w={(row.at(row.value) / 100) * width} bg={color} style={{ borderTopRightRadius: 4, borderBottomRightRadius: 4 }} />
                {row.target !== undefined && (
                  <Box w={2} h={16} radius="full" bg="fg" style={{ position: "absolute", top: 2, left: Math.min(width - 2, Math.max(0, (row.at(row.target) / 100) * width - 1)) }} />
                )}
              </Box>
            </Box>
          ))
        }
      </ChartPlot>
      <Box row aria-hidden align="center" gap={1.5}>
        <Box w={2} h={12} radius="full" bg="fg" />
        <Text variant="caption" color="fgMuted">
          {words.target}
        </Text>
      </Box>
    </ChartFrame>
  );
}
