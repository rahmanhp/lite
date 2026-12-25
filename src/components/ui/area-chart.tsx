"use client";

import { cn } from "@/lib/cn";
import { ChartAxes, ChartFrame, ChartGrid, ChartLegend, ChartPlot, chartLabels, type ChartCardProps } from "./chart-parts";
import { axisFormatter, formatter, niceTicks, percent, seriesTone, sum } from "./chart-utils";

/** One place on the horizontal axis with a value for every series. */
export type SeriesDatum = { label: string; values: number[] };

export type AreaChartProps = ChartCardProps & {
  /** Names of the series, in the order of `values`. */
  series: string[];
  data: SeriesDatum[];
  /** Adds the series up, so the top line is the total. */
  stacked?: boolean;
  /** Height of the plot in pixels. */
  height?: number;
};

/** Area Chart: lines over a light fill for a trend over time, with one series or a few, side by side or stacked. */
export function AreaChart({ series, data, stacked = false, height = 180, format, locale, labels, ...props }: AreaChartProps) {
  const words = chartLabels(labels);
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
  const [min, max] = [ticks[0], ticks[ticks.length - 1]];
  const x = (i: number) => (data.length > 1 ? (i / (data.length - 1)) * 100 : 50);
  const y = (value: number) => 100 - percent(value, min, max);

  const points = data.map((d, i) => ({
    x: x(i),
    y: Math.min(...layers.map((layer) => y(layer[i][1]))),
    label: d.label,
    rows: [
      ...series.map((name, s) => ({ label: series.length > 1 ? name : undefined, value: write(d.values[s] ?? 0), tone: seriesTone(s) })),
      ...(total ? [{ label: words.total, value: write(sum(d.values)) }] : []),
    ],
  }));

  return (
    <ChartFrame
      data-slot="area-chart"
      table={{
        columns: [words.name, ...series, ...(total ? [words.total] : [])],
        rows: data.map((d) => ({ label: d.label, cells: [...series.map((_, s) => write(d.values[s] ?? 0)), ...(total ? [write(sum(d.values))] : [])] })),
      }}
      {...props}
    >
      <ChartAxes thin ticks={ticks} tickFormat={axisFormatter(format, locale, max)} height={height} across={data.map((d, i) => ({ at: x(i), text: d.label }))}>
        <ChartPlot title={props.title} hint={words.hint} points={points} track="x" className="h-full">
          {(active) => (
            <>
              <ChartGrid ticks={ticks} />
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
                {layers.map((layer, s) => {
                  const top = layer.map(([, value], i) => `${x(i)},${y(value)}`);
                  const bottom = layer.map(([value], i) => `${x(i)},${y(value)}`).reverse();
                  return (
                    <g key={s} className={seriesTone(s)}>
                      {/* Fills on top of each other turn muddy, so only the first series has one when they are side by side. */}
                      {(stacked || s === 0) && <polygon points={[...top, ...bottom].join(" ")} className={cn("fill-current", stacked ? "opacity-25" : "opacity-10")} />}
                      <polyline
                        points={top.join(" ")}
                        className="fill-none stroke-current"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                      />
                    </g>
                  );
                })}
              </svg>
              {active !== null && (
                <>
                  <div className="absolute inset-y-0 w-px -translate-x-1/2 bg-line-strong" style={{ left: `${x(active)}%` }} />
                  {layers.map((layer, s) => (
                    <span
                      key={s}
                      className={cn("absolute size-2 -translate-1/2 rounded-full bg-current ring-2 ring-bg", seriesTone(s))}
                      style={{ left: `${x(active)}%`, top: `${y(layer[active][1])}%` }}
                    />
                  ))}
                </>
              )}
            </>
          )}
        </ChartPlot>
      </ChartAxes>
      {series.length > 1 && <ChartLegend items={series.map((label, s) => ({ label, tone: seriesTone(s) }))} />}
    </ChartFrame>
  );
}
