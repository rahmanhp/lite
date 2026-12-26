/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import type { SeriesDatum } from "../area-chart/area-chart";
import { chartLabels } from "../chart-parts/chart-parts";
import { type ChartCardProps, ChartFrame, ChartLegend, ChartPlot } from "../chart-parts/preact";
import { formatter, niceTicks, polar, seriesTone } from "../chart-utils/chart-utils";
import { R, RINGS } from "./radar-chart";

export type RadarChartProps = ChartCardProps & {
  /** Up to three series, or the shapes hide each other. */
  series: string[];
  /** Three or more measures, all on the same scale. */
  data: SeriesDatum[];
  /** The value at the edge; by default a round number above the highest one. */
  max?: number;
};
/** Radar Chart: a few things scored on the same measures, to compare the shape of each. */
export function RadarChart({ series, data, max, format, locale, labels, ...props }: RadarChartProps) {
  const words = chartLabels(labels);
  const write = formatter(format, locale);
  const top = max ?? niceTicks(0, Math.max(...data.flatMap((d) => d.values))).at(-1)!;
  const at = (i: number, value: number) => polar(50, R * Math.min(1, Math.max(0, value / top)), i / data.length);
  const shape = (value: (i: number) => number) =>
    data
      .map((_, i) => at(i, value(i)))
      .map((p) => `${p.x},${p.y}`)
      .join(" ");

  const points = data.map((d, i) => ({
    ...at(i, Math.max(...d.values)),
    label: d.label,
    rows: series.map((name, s) => ({ label: series.length > 1 ? name : undefined, value: write(d.values[s] ?? 0), tone: seriesTone(s) })),
  }));

  return (
    <ChartFrame
      data-slot="radar-chart"
      table={{ columns: [words.name, ...series], rows: data.map((d) => ({ label: d.label, cells: series.map((_, s) => write(d.values[s] ?? 0)) })) }}
      {...props}
    >
      <ChartPlot title={props.title} hint={words.hint} points={points} track="xy" className="mx-auto -mb-3 aspect-square w-full max-w-60">
        {(active) => (
          <>
            <svg viewBox="0 0 100 100" className="size-full overflow-visible">
              {RINGS.map((ring) => (
                <polygon key={ring} points={shape(() => top * ring)} className="fill-none stroke-line" vectorEffect="non-scaling-stroke" />
              ))}
              {data.map((_, i) => (
                <line key={i} x1={50} y1={50} x2={at(i, top).x} y2={at(i, top).y} className={active === i ? "stroke-fg-muted" : "stroke-line"} vectorEffect="non-scaling-stroke" />
              ))}
              {series.map((_, s) => (
                <polygon
                  key={s}
                  points={shape((i) => data[i].values[s] ?? 0)}
                  className={cn("fill-current stroke-current [fill-opacity:0.1]", seriesTone(s))}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
            {data.map((d, i) => {
              const corner = polar(50, R + 4, i / data.length);
              const side = Math.round((corner.x - 50) * 10) / 10;
              return (
                <span
                  key={i}
                  className={cn("absolute text-caption whitespace-nowrap", active === i ? "text-fg" : "text-fg-muted")}
                  style={{ left: `${corner.x}%`, top: `${corner.y}%`, translate: `${side > 5 ? "0" : side < -5 ? "-100%" : "-50%"} ${corner.y < 30 ? "-80%" : corner.y > 70 ? "-10%" : "-50%"}` }}
                >
                  {d.label}
                </span>
              );
            })}
            {active !== null &&
              series.map((_, s) => {
                const dot = at(active, data[active].values[s] ?? 0);
                return <span key={s} className={cn("absolute size-2 -translate-1/2 rounded-full bg-current ring-2 ring-bg", seriesTone(s))} style={{ left: `${dot.x}%`, top: `${dot.y}%` }} />;
              })}
          </>
        )}
      </ChartPlot>
      {series.length > 1 && <ChartLegend className="justify-center" items={series.map((label, s) => ({ label, tone: seriesTone(s) }))} />}
    </ChartFrame>
  );
}
