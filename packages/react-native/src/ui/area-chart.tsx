import { Circle, G, Line, Polygon, Polyline } from "react-native-svg";
import { ChartAxes, ChartCanvas, ChartFrame, ChartGrid, ChartLegend, ChartPlot, chartLabels, type ChartCardProps } from "@/lib/chart-parts";
import { axisFormatter, formatter, niceTicks, percent, sum, useSeriesColor } from "@/lib/charts";
import { useColors } from "@/lib/theme";

/** One place on the horizontal axis with a value for every series. */
export type SeriesDatum = { label: string; values: number[] };

export type AreaChartProps = ChartCardProps & {
  /** Names of the series, in the order of `values`. */
  series: string[];
  data: SeriesDatum[];
  /** Adds the series up, so the top line is the total. */
  stacked?: boolean;
  /** Height of the plot. */
  height?: number;
};

/** Lines over a light fill for a trend over time, with one series or a few, side by side or stacked. */
export function AreaChart({ series, data, stacked = false, height = 180, format, locale, labels, ...props }: AreaChartProps) {
  const words = chartLabels(labels);
  const colors = useColors();
  const color = useSeriesColor();
  const write = formatter(format, locale);
  const total = stacked && series.length > 1;

  /** Bottom and top of every series at every place. */
  const layers = series.map((_, s) =>
    data.map((d) => {
      const base = stacked ? sum(d.values.slice(0, s)) : 0;
      return [base, base + (d.values[s] ?? 0)] as const;
    }),
  );
  const all = layers.flat(2);
  const ticks = niceTicks(Math.min(0, ...all), Math.max(0, ...all));
  const [min, max] = [ticks[0]!, ticks[ticks.length - 1]!];
  const x = (i: number) => (data.length > 1 ? (i / (data.length - 1)) * 100 : 50);
  const y = (value: number) => 100 - percent(value, min, max);

  const points = data.map((d, i) => ({
    x: x(i),
    y: Math.min(...layers.map((layer) => y(layer[i]![1]))),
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
      <ChartAxes thin ticks={ticks} tickFormat={axisFormatter(format, locale, max)} height={height} across={data.map((d, i) => ({ at: x(i), text: d.label }))}>
        <ChartPlot title={props.title} hint={words.hint} points={points} h={height}>
          {(active, size) => {
            const at = (i: number, value: number) => ({ cx: (x(i) / 100) * size.width, cy: (y(value) / 100) * size.height });
            const line = (values: number[]) => values.map((value, i) => `${at(i, value).cx},${at(i, value).cy}`);
            return (
              <ChartCanvas {...size}>
                <ChartGrid ticks={ticks} {...size} />
                {layers.map((layer, s) => {
                  const top = line(layer.map(([, value]) => value));
                  const bottom = line(layer.map(([value]) => value)).reverse();
                  return (
                    <G key={s}>
                      {/* Fills on top of each other turn muddy, so only the first series has one when they are side by side. */}
                      {(stacked || s === 0) && <Polygon points={[...top, ...bottom].join(" ")} fill={color(s)} fillOpacity={stacked ? 0.25 : 0.1} />}
                      <Polyline points={top.join(" ")} fill="none" stroke={color(s)} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                    </G>
                  );
                })}
                {active !== null && (
                  <>
                    <Line x1={at(active, 0).cx} x2={at(active, 0).cx} y1={0} y2={size.height} stroke={colors.lineStrong} />
                    {layers.map((layer, s) => (
                      <Circle key={s} {...at(active, layer[active]![1])} r={5} fill={color(s)} stroke={colors.bg} strokeWidth={2} />
                    ))}
                  </>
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
