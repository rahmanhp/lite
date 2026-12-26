/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import { chartLabels } from "../chart-parts/chart-parts";
import { ChartAxes, type ChartCardProps, ChartFrame, ChartGrid, ChartLegend, ChartPlot } from "../chart-parts/preact";
import { axisFormatter, type ChartFormat, formatter, niceTicks, percent, seriesTone } from "../chart-utils/chart-utils";
import type { ScatterSeries } from "./scatter-chart";

export type ScatterChartProps = ChartCardProps & {
  /** Up to three groups. */
  series: ScatterSeries[];
  /** What the horizontal axis measures. */
  xLabel: string;
  /** What the vertical axis measures. */
  yLabel: string;
  /** How numbers on the horizontal axis are written; `format` is for the vertical one. */
  xFormat?: ChartFormat;
  /** Height of the plot in pixels. */
  height?: number;
};
/** Scatter Chart: one dot per item on two measures, to see if they move together and which items stand out. */
export function ScatterChart({ series, xLabel, yLabel, xFormat, height = 220, format, locale, labels, ...props }: ScatterChartProps) {
  const words = chartLabels(labels);
  const writeX = formatter(xFormat, locale);
  const writeY = formatter(format, locale);
  const dots = series.flatMap((group, s) => group.points.map((point) => ({ ...point, s, name: point.label ?? group.name })));
  const across = niceTicks(Math.min(...dots.map((dot) => dot.x)), Math.max(...dots.map((dot) => dot.x)));
  const ticks = niceTicks(Math.min(...dots.map((dot) => dot.y)), Math.max(...dots.map((dot) => dot.y)));
  const x = (value: number) => percent(value, across[0], across[across.length - 1]);
  const y = (value: number) => 100 - percent(value, ticks[0], ticks[ticks.length - 1]);
  const tickX = axisFormatter(xFormat, locale, across.at(-1));

  return (
    <ChartFrame
      data-slot="scatter-chart"
      table={{ columns: [words.name, xLabel, yLabel], rows: dots.map((dot) => ({ label: dot.name, cells: [writeX(dot.x), writeY(dot.y)] })) }}
      {...props}
    >
      <div className="flex flex-col gap-1 text-caption text-fg-muted">
        <span aria-hidden="true">{yLabel}</span>
        <ChartAxes ticks={ticks} tickFormat={axisFormatter(format, locale, ticks.at(-1))} height={height} across={across.map((tick) => ({ at: x(tick), text: tickX(tick) }))}>
          <ChartPlot
            title={props.title}
            hint={words.hint}
            track="xy"
            className="h-full"
            points={dots.map((dot) => ({
              x: x(dot.x),
              y: y(dot.y),
              label: dot.name,
              rows: [
                { value: writeX(dot.x), label: xLabel },
                { value: writeY(dot.y), label: yLabel },
              ],
            }))}
          >
            {(active) => (
              <>
                <ChartGrid ticks={ticks} />
                {dots.map((dot, i) => (
                  <span
                    key={i}
                    className={cn("absolute size-2.5 -translate-1/2 rounded-full bg-current ring-2 ring-bg transition-transform", seriesTone(dot.s), active === i && "z-1 scale-150")}
                    style={{ left: `${x(dot.x)}%`, top: `${y(dot.y)}%` }}
                  />
                ))}
              </>
            )}
          </ChartPlot>
        </ChartAxes>
        <span aria-hidden="true" className="text-right">
          {xLabel}
        </span>
      </div>
      {series.length > 1 && <ChartLegend items={series.map((group, s) => ({ label: group.name, tone: seriesTone(s) }))} />}
    </ChartFrame>
  );
}
