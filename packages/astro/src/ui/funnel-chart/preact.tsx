/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import { chartLabels, type ChartLabels } from "../chart-parts/chart-parts";
import { type ChartCardProps, ChartFrame, ChartPlot } from "../chart-parts/preact";
import { dim, formatter, seriesTone } from "../chart-utils/chart-utils";
import type { ChartItem } from "../donut-chart/donut-chart";
import { LABELS } from "./funnel-chart";

export type FunnelChartProps = Omit<ChartCardProps, "labels"> & {
  /** The steps in order, the largest first. */
  data: ChartItem[];
  labels?: Partial<ChartLabels & typeof LABELS>;
};
/** Funnel Chart: how many people are left at every step, and where most of them stop. */
export function FunnelChart({ data, format, locale, labels, ...props }: FunnelChartProps) {
  const words = { ...LABELS, ...chartLabels(labels), ...labels };
  const write = formatter(format, locale);
  const share = formatter({ style: "percent" }, locale);
  const first = data[0]?.value || 1;
  const steps = data.map((d, i) => ({
    ...d,
    width: (d.value / first) * 100,
    next: ((data[i + 1]?.value ?? d.value) / first) * 100,
    ofFirst: share(d.value / first),
    ofPrevious: i > 0 && data[i - 1].value > 0 ? share(d.value / data[i - 1].value) : "–",
  }));

  return (
    <ChartFrame
      data-slot="funnel-chart"
      table={{
        columns: [words.name, words.value, `% ${words.ofFirst}`, `% ${words.ofPrevious}`],
        rows: steps.map((step) => ({ label: step.label, cells: [write(step.value), step.ofFirst, step.ofPrevious] })),
      }}
      {...props}
    >
      <ChartPlot
        title={props.title}
        hint={words.hint}
        track="y"
        className="flex flex-col gap-0.5"
        points={steps.map((step, i) => ({
          x: 50,
          y: ((i + 0.5) / steps.length) * 100,
          label: step.label,
          rows: [{ value: write(step.value) }, { value: step.ofFirst, label: words.ofFirst }, ...(i > 0 ? [{ value: step.ofPrevious, label: words.ofPrevious }] : [])],
        }))}
      >
        {(active) =>
          steps.map((step, i) => (
            <div key={i} data-point={i} className={cn("grid h-11 grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] items-center gap-2 text-caption transition-opacity", dim(active, i))}>
              <span className="text-fg-muted">{step.label}</span>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={cn("size-full", seriesTone(0))}>
                <polygon
                  points={`${50 - step.width / 2},0 ${50 + step.width / 2},0 ${50 + step.next / 2},100 ${50 - step.next / 2},100`}
                  className="fill-current"
                />
              </svg>
              <span className="text-right">
                <span className="font-semibold text-fg tabular-nums">{write(step.value)}</span>
                <span className="block text-fg-muted tabular-nums">{step.ofFirst}</span>
              </span>
            </div>
          ))
        }
      </ChartPlot>
    </ChartFrame>
  );
}
