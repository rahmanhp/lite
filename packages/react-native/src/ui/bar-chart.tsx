import { Path } from "react-native-svg";
import { ChartAxes, ChartBand, ChartCanvas, ChartFrame, ChartGrid, ChartLegend, ChartPlot, chartLabels, type ChartCardProps } from "@/lib/chart-parts";
import { axisFormatter, barPath, formatter, niceTicks, percent, sum, useSeriesColor } from "@/lib/charts";
import type { SeriesDatum } from "./area-chart";

export type BarChartProps = ChartCardProps & {
  /** Names of the series, in the order of `values`. */
  series: string[];
  data: SeriesDatum[];
  /** `grouped` puts the bars of a place side by side, `stacked` on top of each other. */
  layout?: "grouped" | "stacked";
  /** Height of the plot. */
  height?: number;
};

const GAP = 2;
const WIDEST = 24;

/** Grouped bars to compare series with each other, stacked bars to compare totals and their parts. */
export function BarChart({ series, data, layout = "grouped", height = 180, format, locale, labels, ...props }: BarChartProps) {
  const words = chartLabels(labels);
  const color = useSeriesColor();
  const write = formatter(format, locale);
  const stacked = layout === "stacked";
  const total = stacked && series.length > 1;

  /** From and to of every bar; in a stack, values below zero grow down from zero on their own. */
  const bars = data.map((d) => {
    let [up, down] = [0, 0];
    return series.map((_, s) => {
      const value = d.values[s] ?? 0;
      if (!stacked) return [0, value] as const;
      const from = value < 0 ? down : up;
      if (value < 0) down += value;
      else up += value;
      return [from, from + value] as const;
    });
  });
  const all = bars.flat(2);
  const ticks = niceTicks(Math.min(0, ...all), Math.max(0, ...all));
  const [min, max] = [ticks[0]!, ticks[ticks.length - 1]!];

  const points = data.map((d, i) => ({
    x: ((i + 0.5) / data.length) * 100,
    y: 100 - percent(Math.max(0, ...bars[i]!.flat()), min, max),
    label: d.label,
    rows: [
      ...series.map((name, s) => ({ label: series.length > 1 ? name : undefined, value: write(d.values[s] ?? 0), color: color(s) })),
      ...(total ? [{ label: words.total, value: write(sum(d.values)) }] : []),
    ],
  }));

  return (
    <ChartFrame
      table={{
        columns: [words.name, ...series, ...(total ? [words.total] : [])],
        rows: data.map((d) => ({ label: d.label, cells: [...series.map((_, s) => write(d.values[s] ?? 0)), ...(total ? [write(sum(d.values))] : [])] })),
      }}
      {...props}
    >
      <ChartAxes ticks={ticks} tickFormat={axisFormatter(format, locale, max)} height={height} across={data.map((d, i) => ({ at: points[i]!.x, text: d.label }))}>
        <ChartPlot title={props.title} hint={words.hint} points={points} h={height}>
          {(active, size) => {
            const slots = stacked ? 1 : series.length;
            const band = size.width / data.length;
            const width = Math.max(1, Math.min(WIDEST, (band * 0.75 - GAP * (slots - 1)) / slots));
            const y = (value: number) => size.height * (1 - percent(value, min, max) / 100);
            return (
              <ChartCanvas {...size}>
                <ChartBand index={active} count={data.length} {...size} />
                <ChartGrid ticks={ticks} {...size} />
                {bars.flatMap((group, i) =>
                  group.map(([from, to], s) => {
                    if (from === to) return null;
                    const left = band * (i + 0.5) - (width * slots + GAP * (slots - 1)) / 2 + (stacked ? 0 : s * (width + GAP));
                    // Parts of a stack keep a gap, and only the end away from zero is round.
                    const last = !stacked || !group.slice(s + 1).some(([a, b]) => a !== b && b > 0 === to > 0);
                    const length = Math.max(1, Math.abs(y(to) - y(from)) - (from === 0 ? 0 : GAP));
                    const top = to > 0 ? y(to) : y(to) - length;
                    return <Path key={`${i}-${s}`} d={barPath(left, top, width, length, last ? (to > 0 ? "top" : "bottom") : "none")} fill={color(s)} />;
                  }),
                )}
              </ChartCanvas>
            );
          }}
        </ChartPlot>
      </ChartAxes>
      {series.length > 1 && <ChartLegend items={series.map((label, s) => ({ label, color: color(s) }))} />}
    </ChartFrame>
  );
}
