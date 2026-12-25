"use client";

import { cn } from "@/lib/cn";
import { ChartFrame, ChartPlot, chartLabels, type ChartCardProps, type ChartLabels } from "./chart-parts";
import { formatter, percent, seriesTone } from "./chart-utils";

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
const SHADES = ["bg-line-strong", "bg-line", "bg-muted"];

/** Bullet Chart: a value against its target in one thin row, with ranges behind it, for a list of goals. */
export function BulletChart({ data, format, locale, labels, ...props }: BulletChartProps) {
  const words = { ...LABELS, ...chartLabels(labels), ...labels };
  const write = formatter(format, locale);
  const rows = data.map((d) => {
    const max = d.max ?? Math.max(d.value, d.target ?? 0, ...(d.ranges ?? []));
    return { ...d, max, ends: [...(d.ranges ?? []).filter((end) => end < max), max], at: (value: number) => Math.min(100, Math.max(0, percent(value, 0, max))) };
  });

  return (
    <ChartFrame
      data-slot="bullet-chart"
      table={{ columns: [words.name, words.value, words.target], rows: data.map((d) => ({ label: d.label, cells: [write(d.value), d.target === undefined ? "–" : write(d.target)] })) }}
      {...props}
    >
      <ChartPlot
        title={props.title}
        hint={words.hint}
        track="y"
        className="flex flex-col"
        points={rows.map((row, i) => ({
          x: row.at(row.value),
          y: ((i + 0.5) / rows.length) * 100,
          label: row.label,
          rows: [{ value: write(row.value), tone: seriesTone(0) }, ...(row.target === undefined ? [] : [{ value: write(row.target), label: words.target }])],
        }))}
      >
        {() =>
          rows.map((row, i) => (
            <div key={i} data-point={i} className="flex flex-col gap-1.5 py-2 first:pt-0 last:pb-0">
              <span className="flex items-baseline justify-between gap-3 text-caption">
                <span className="text-fg-muted">{row.label}</span>
                <span className="font-semibold text-fg tabular-nums">{write(row.value)}</span>
              </span>
              <span className="relative flex h-5 items-center">
                {/* The widest range first, so the shorter ones lie on top of it. */}
                {row.ends
                  .map((end, r) => (
                    <span key={r} className={cn("absolute inset-y-0 left-0 rounded-sm", SHADES[Math.max(0, SHADES.length - row.ends.length + r)])} style={{ width: `${row.at(end)}%` }} />
                  ))
                  .reverse()}
                <span className={cn("absolute left-0 h-2 rounded-r-sm bg-current", seriesTone(0))} style={{ width: `${row.at(row.value)}%` }} />
                {row.target !== undefined && <span className="absolute inset-y-0.5 w-0.5 -translate-x-1/2 rounded-full bg-fg" style={{ left: `clamp(1px, ${row.at(row.target)}%, calc(100% - 1px))` }} />}
              </span>
            </div>
          ))
        }
      </ChartPlot>
      <span aria-hidden="true" className="flex items-center gap-1.5 text-caption text-fg-muted">
        <span className="h-3 w-0.5 rounded-full bg-fg" />
        {words.target}
      </span>
    </ChartFrame>
  );
}
