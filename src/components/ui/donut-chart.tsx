"use client";

import { cn } from "@/lib/cn";
import { ChartFrame, ChartLegend, ChartPlot, chartLabels, type ChartCardProps } from "./chart-parts";
import { dim, formatter, polar, seriesTone, sum } from "./chart-utils";

/** A name with one number: a part, a stage, a tile. */
export type ChartItem = { label: string; value: number };

export type DonutChartProps = ChartCardProps & {
  /** Up to five parts; combine the rest into "Other". */
  data: ChartItem[];
  /** The words under the total in the middle. */
  centerLabel?: string;
};

const R = 42;
const C = 2 * Math.PI * R;
const GAP = 1.5;

/** Donut Chart: the parts of one whole, with the total in the middle and every part named beside it. */
export function DonutChart({ data, centerLabel, format, locale, labels, ...props }: DonutChartProps) {
  const words = chartLabels(labels);
  const write = formatter(format, locale);
  const share = formatter({ style: "percent" }, locale);
  const total = sum(data.map((d) => d.value));
  const parts = data.map((d, i) => ({ ...d, share: total ? d.value / total : 0, start: total ? sum(data.slice(0, i).map((p) => p.value)) / total : 0 }));

  const points = parts.map((part) => ({
    ...polar(50, R, part.start + part.share / 2),
    label: part.label,
    rows: [{ value: write(part.value), label: share(part.share) }],
  }));

  return (
    <ChartFrame
      data-slot="donut-chart"
      table={{ columns: [words.name, words.value, "%"], rows: parts.map((part) => ({ label: part.label, cells: [write(part.value), share(part.share)] })) }}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <ChartPlot title={props.title} hint={words.hint} points={points} className="mx-auto size-40 shrink-0 rounded-full">
          {(active) => (
            <>
              <svg viewBox="0 0 100 100" className="size-full -rotate-90">
                {parts.map((part, i) => (
                  <circle
                    key={i}
                    data-point={i}
                    cx={50}
                    cy={50}
                    r={R}
                    className={cn("fill-none stroke-current transition-opacity [pointer-events:stroke]", seriesTone(i), dim(active, i))}
                    strokeWidth={12}
                    strokeDasharray={`${Math.max(0, part.share * C - (part.share < 1 ? GAP : 0))} ${C}`}
                    strokeDashoffset={-part.start * C}
                  />
                ))}
              </svg>
              <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-h3 text-fg">{write(total)}</span>
                <span className="text-caption text-fg-muted">{centerLabel ?? words.total}</span>
              </span>
            </>
          )}
        </ChartPlot>
        <ChartLegend className="min-w-32 flex-1 flex-col flex-nowrap" items={parts.map((part, i) => ({ label: part.label, tone: seriesTone(i), value: share(part.share) }))} />
      </div>
    </ChartFrame>
  );
}
