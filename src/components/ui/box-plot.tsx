"use client";

import { cn } from "@/lib/cn";
import { ChartAxes, ChartBand, ChartFrame, ChartGrid, ChartPlot, chartLabels, type ChartCardProps, type ChartLabels } from "./chart-parts";
import { axisFormatter, formatter, niceTicks, percent, seriesTone } from "./chart-utils";

const LABELS = { min: "Lowest", q1: "Lower quarter", median: "Median", q3: "Upper quarter", max: "Highest", outliers: "Outliers" };

export type BoxDatum = {
  label: string;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  /** Single values far from the rest, drawn as dots. */
  outliers?: number[];
};

export type BoxPlotProps = Omit<ChartCardProps, "labels"> & {
  data: BoxDatum[];
  /** Height of the plot in pixels. */
  height?: number;
  labels?: Partial<ChartLabels & typeof LABELS>;
};

/** Box Plot: how values are spread in each group. The box holds the middle half, the line in it is the median. */
export function BoxPlot({ data, height = 220, format, locale, labels, ...props }: BoxPlotProps) {
  const words = { ...LABELS, ...chartLabels(labels), ...labels };
  const write = formatter(format, locale);
  const all = data.flatMap((d) => [d.min, d.max, ...(d.outliers ?? [])]);
  const ticks = niceTicks(Math.min(...all), Math.max(...all));
  const [low, high] = [ticks[0], ticks[ticks.length - 1]];
  const at = (value: number) => percent(value, low, high);
  const list = (values: number[] = []) => values.map((value) => write(value)).join(", ") || "–";

  const points = data.map((d, i) => ({
    x: ((i + 0.5) / data.length) * 100,
    y: 100 - at(d.max),
    label: d.label,
    rows: [
      { value: write(d.max), label: words.max },
      { value: write(d.q3), label: words.q3 },
      { value: write(d.median), label: words.median },
      { value: write(d.q1), label: words.q1 },
      { value: write(d.min), label: words.min },
      ...(d.outliers?.length ? [{ value: list(d.outliers), label: words.outliers }] : []),
    ],
  }));

  return (
    <ChartFrame
      data-slot="box-plot"
      table={{
        columns: [words.name, words.min, words.q1, words.median, words.q3, words.max, words.outliers],
        rows: data.map((d) => ({ label: d.label, cells: [...[d.min, d.q1, d.median, d.q3, d.max].map((value) => write(value)), list(d.outliers)] })),
      }}
      {...props}
    >
      <ChartAxes ticks={ticks} tickFormat={axisFormatter(format, locale, high)} height={height} across={data.map((d, i) => ({ at: points[i].x, text: d.label }))}>
        <ChartPlot title={props.title} hint={words.hint} points={points} track="x" className="h-full">
          {(active) => (
            <>
              <ChartBand index={active} count={data.length} />
              <ChartGrid ticks={ticks} />
              {data.map((d, i) => (
                <div key={i} className={cn("absolute inset-y-0 flex justify-center", seriesTone(0))} style={{ left: `${(i / data.length) * 100}%`, width: `${100 / data.length}%` }}>
                  <span className="absolute w-px bg-current" style={{ bottom: `${at(d.min)}%`, height: `${at(d.max) - at(d.min)}%` }} />
                  {[d.min, d.max].map((end, e) => (
                    <span key={e} className="absolute h-px w-3 bg-current" style={{ bottom: `${at(end)}%` }} />
                  ))}
                  <span className="absolute w-3/5 max-w-8 rounded-sm bg-bg" style={{ bottom: `${at(d.q1)}%`, height: `${at(d.q3) - at(d.q1)}%` }}>
                    <span className="block size-full rounded-sm border border-current bg-primary/20" />
                  </span>
                  <span className="absolute h-0.5 w-3/5 max-w-8 translate-y-1/2 bg-current" style={{ bottom: `${at(d.median)}%` }} />
                  {d.outliers?.map((value, o) => (
                    <span key={o} className="absolute size-1.5 translate-y-1/2 rounded-full border border-current bg-bg" style={{ bottom: `${at(value)}%` }} />
                  ))}
                </div>
              ))}
            </>
          )}
        </ChartPlot>
      </ChartAxes>
    </ChartFrame>
  );
}
