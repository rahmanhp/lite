/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import type { SeriesDatum } from "../area-chart/area-chart";
import { chartLabels } from "../chart-parts/chart-parts";
import { ChartAxes, ChartBand, type ChartCardProps, ChartFrame, ChartGrid, ChartLegend, ChartPlot } from "../chart-parts/preact";
import { axisFormatter, formatter, niceTicks, percent, seriesTone, sum } from "../chart-utils/chart-utils";

export type BarChartProps = ChartCardProps & {
  /** Names of the series, in the order of `values`. */
  series: string[];
  data: SeriesDatum[];
  /** `grouped` puts the bars of a place side by side, `stacked` on top of each other. */
  layout?: "grouped" | "stacked";
  /** Height of the plot in pixels. */
  height?: number;
};
/** Bar Chart: grouped bars to compare series with each other, stacked bars to compare totals and their parts. */
export function BarChart({ series, data, layout = "grouped", height = 180, format, locale, labels, ...props }: BarChartProps) {
  const words = chartLabels(labels);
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
  const [min, max] = [ticks[0], ticks[ticks.length - 1]];

  const points = data.map((d, i) => ({
    x: ((i + 0.5) / data.length) * 100,
    y: 100 - percent(Math.max(0, ...bars[i].flat()), min, max),
    label: d.label,
    rows: [
      ...series.map((name, s) => ({ label: series.length > 1 ? name : undefined, value: write(d.values[s] ?? 0), tone: seriesTone(s) })),
      ...(total ? [{ label: words.total, value: write(sum(d.values)) }] : []),
    ],
  }));

  return (
    <ChartFrame
      data-slot="bar-chart"
      table={{
        columns: [words.name, ...series, ...(total ? [words.total] : [])],
        rows: data.map((d) => ({ label: d.label, cells: [...series.map((_, s) => write(d.values[s] ?? 0)), ...(total ? [write(sum(d.values))] : [])] })),
      }}
      {...props}
    >
      <ChartAxes ticks={ticks} tickFormat={axisFormatter(format, locale, max)} height={height} across={data.map((d, i) => ({ at: points[i].x, text: d.label }))}>
        <ChartPlot title={props.title} hint={words.hint} points={points} track="x" className="h-full">
          {(active) => (
            <>
              <ChartBand index={active} count={data.length} />
              <ChartGrid ticks={ticks} />
              <div className="absolute inset-0 flex">
                {bars.map((group, i) => (
                  <div key={i} className="flex min-w-0 flex-1 justify-center">
                    <div className="flex w-3/4 justify-center gap-0.5">
                      {stacked ? <BarSlot bars={group} min={min} max={max} /> : group.map((bar, s) => <BarSlot key={s} bars={[bar]} first={s} min={min} max={max} />)}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </ChartPlot>
      </ChartAxes>
      {series.length > 1 && <ChartLegend items={series.map((label, s) => ({ label, tone: seriesTone(s) }))} />}
    </ChartFrame>
  );
}
/** One column of bars, at most 24px wide. Only the end away from zero is round, and parts of a stack keep a 2px gap. */
function BarSlot({ bars, first = 0, min, max }: { bars: (readonly [number, number])[]; first?: number; min: number; max: number }) {
  const top = Math.max(...bars.map((bar) => bar[1]));
  const bottom = Math.min(...bars.map((bar) => bar[1]));
  return (
    <div className="relative h-full max-w-6 min-w-0 flex-1">
      {bars.map(([from, to], i) => {
        if (from === to) return null;
        const size = Math.abs(percent(to, min, max) - percent(from, min, max));
        return (
          <span
            key={i}
            data-slot="bar"
            className={cn("absolute inset-x-0 bg-current", seriesTone(first + i), to > 0 && to === top && "rounded-t-sm", to < 0 && to === bottom && "rounded-b-sm")}
            style={{ bottom: `${percent(Math.min(from, to), min, max)}%`, height: from === 0 ? `${size}%` : `calc(${size}% - 2px)`, marginBottom: from > 0 ? 2 : undefined }}
          />
        );
      })}
    </div>
  );
}
