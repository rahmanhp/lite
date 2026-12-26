/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import { chartLabels } from "../chart-parts/chart-parts";
import { type ChartCardProps, ChartFrame, ChartLegend, ChartPlot } from "../chart-parts/preact";
import { dim, formatter, polar, seriesTone } from "../chart-utils/chart-utils";
import type { ChartItem } from "../donut-chart/donut-chart";
import { OUTER, STEP, WIDTH } from "./radial-chart";

export type RadialChartProps = ChartCardProps & {
  /** Up to four rings, the first one outside. */
  data: ChartItem[];
  /** The value of a full ring. */
  max?: number;
};
/** Radial Chart: a few values against the same whole, each as its own ring. */
export function RadialChart({ data, max = 100, format, locale, labels, ...props }: RadialChartProps) {
  const words = chartLabels(labels);
  const write = formatter(format, locale);
  const rings = data.map((d, i) => ({ ...d, radius: OUTER - i * STEP, share: Math.min(1, Math.max(0, d.value / max)) }));

  return (
    <ChartFrame
      data-slot="radial-chart"
      table={{ columns: [words.name, words.value], rows: data.map((d) => ({ label: d.label, cells: [write(d.value)] })) }}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <ChartPlot
          title={props.title}
          hint={words.hint}
          points={rings.map((ring) => ({ ...polar(50, ring.radius, ring.share), label: ring.label, rows: [{ value: write(ring.value) }] }))}
          className="mx-auto size-40 shrink-0 rounded-full"
        >
          {(active) => (
            <svg viewBox="0 0 100 100" className="size-full -rotate-90">
              {rings.map((ring, i) => {
                const length = 2 * Math.PI * ring.radius;
                return (
                  <g key={i} data-point={i} strokeWidth={WIDTH} className={cn("transition-opacity [pointer-events:stroke]", seriesTone(i), dim(active, i))}>
                    <circle cx={50} cy={50} r={ring.radius} className="fill-none stroke-current opacity-15" />
                    {ring.share > 0 && (
                      <circle
                        cx={50}
                        cy={50}
                        r={ring.radius}
                        className="fill-none stroke-current"
                        strokeLinecap="round"
                        strokeDasharray={ring.share === 1 ? undefined : `${ring.share * length} ${length}`}
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          )}
        </ChartPlot>
        <ChartLegend className="min-w-32 flex-1 flex-col flex-nowrap" items={data.map((d, i) => ({ label: d.label, tone: seriesTone(i), value: write(d.value) }))} />
      </div>
    </ChartFrame>
  );
}
