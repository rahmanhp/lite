"use client";

import { cn } from "@/lib/cn";
import { ChartAxes, ChartBand, ChartFrame, ChartGrid, ChartLegend, ChartPlot, chartLabels, type ChartCardProps, type ChartLabels } from "./chart-parts";
import { axisFormatter, formatter, niceTicks, percent, STATUS_TONES } from "./chart-utils";

const LABELS = { open: "Open", high: "High", low: "Low", close: "Close", up: "Up", down: "Down" };

export type Candle = { label: string; open: number; high: number; low: number; close: number };

export type CandlestickChartProps = Omit<ChartCardProps, "labels"> & {
  data: Candle[];
  /** Height of the plot in pixels. */
  height?: number;
  labels?: Partial<ChartLabels & typeof LABELS>;
};

/** Candlestick Chart: the open, high, low and close of a price per day. Days up are hollow, days down are filled. */
export function CandlestickChart({ data, height = 220, format, locale, labels, ...props }: CandlestickChartProps) {
  const words = { ...LABELS, ...chartLabels(labels), ...labels };
  const write = formatter(format, locale);
  const ticks = niceTicks(Math.min(...data.map((d) => d.low)), Math.max(...data.map((d) => d.high)));
  const [min, max] = [ticks[0], ticks[ticks.length - 1]];
  const at = (value: number) => percent(value, min, max);

  const points = data.map((d, i) => ({
    x: ((i + 0.5) / data.length) * 100,
    y: 100 - at(d.high),
    label: d.label,
    rows: [
      { value: write(d.open), label: words.open },
      { value: write(d.high), label: words.high },
      { value: write(d.low), label: words.low },
      { value: write(d.close), label: words.close },
    ],
  }));

  return (
    <ChartFrame
      data-slot="candlestick-chart"
      table={{ columns: [words.name, words.open, words.high, words.low, words.close], rows: data.map((d) => ({ label: d.label, cells: [d.open, d.high, d.low, d.close].map((value) => write(value)) })) }}
      {...props}
    >
      <ChartAxes thin ticks={ticks} tickFormat={axisFormatter(format, locale, max)} height={height} across={data.map((d, i) => ({ at: points[i].x, text: d.label }))}>
        <ChartPlot title={props.title} hint={words.hint} points={points} track="x" className="h-full">
          {(active) => (
            <>
              <ChartBand index={active} count={data.length} />
              <ChartGrid ticks={ticks} />
              {data.map((d, i) => {
                const up = d.close >= d.open;
                return (
                  <div
                    key={i}
                    className={cn("absolute inset-y-0 flex justify-center", up ? STATUS_TONES.success : STATUS_TONES.danger)}
                    style={{ left: `${(i / data.length) * 100}%`, width: `${100 / data.length}%` }}
                  >
                    <span className="absolute w-px bg-current" style={{ bottom: `${at(d.low)}%`, height: `${at(d.high) - at(d.low)}%` }} />
                    <span
                      className={cn("absolute w-3/5 max-w-3 border border-current", up ? "bg-bg" : "bg-current")}
                      style={{ bottom: `${at(Math.min(d.open, d.close))}%`, height: `max(2px, ${Math.abs(at(d.close) - at(d.open))}%)` }}
                    />
                  </div>
                );
              })}
            </>
          )}
        </ChartPlot>
      </ChartAxes>
      <ChartLegend
        items={[
          { label: words.up, tone: cn(STATUS_TONES.success, "border border-current bg-transparent") },
          { label: words.down, tone: STATUS_TONES.danger },
        ]}
      />
    </ChartFrame>
  );
}
