"use client";

import { cn } from "@/lib/cn";
import { ChartAxes, ChartBand, ChartFrame, ChartGrid, ChartLegend, ChartPlot, chartLabels, type ChartCardProps, type ChartLabels } from "./chart-parts";
import { axisFormatter, formatter, niceTicks, percent, seriesTone, STATUS_TONES } from "./chart-utils";

const LABELS = { up: "Increase", down: "Decrease", balance: "Balance" };

export type WaterfallStep = {
  label: string;
  /** A change, up or down. For a total it is left out, or it sets the balance, such as the opening one. */
  value?: number;
  /** Draws the balance so far as a full bar. */
  total?: boolean;
};

export type WaterfallChartProps = Omit<ChartCardProps, "labels"> & {
  data: WaterfallStep[];
  /** Height of the plot in pixels. */
  height?: number;
  labels?: Partial<ChartLabels & typeof LABELS>;
};

type Step = { label: string; total: boolean; from: number; to: number; up: boolean; tone: string };

/** Waterfall Chart: how a number got from its start to its end, one gain or loss at a time. */
export function WaterfallChart({ data, height = 200, format, locale, labels, ...props }: WaterfallChartProps) {
  const words = { ...LABELS, ...chartLabels(labels), ...labels };
  const write = formatter(format, locale);
  const change = (value: number) => (value > 0 ? `+${write(value)}` : write(value));

  const steps = data.reduce<Step[]>((done, d) => {
    const before = done.at(-1)?.to ?? 0;
    const from = d.total ? 0 : before;
    const to = d.total ? (d.value ?? before) : before + (d.value ?? 0);
    const up = to >= from;
    const tone = d.total ? seriesTone(0) : up ? STATUS_TONES.success : STATUS_TONES.danger;
    return [...done, { label: d.label, total: !!d.total, from, to, up, tone }];
  }, []);
  const all = steps.flatMap((step) => [step.from, step.to]);
  const ticks = niceTicks(Math.min(0, ...all), Math.max(0, ...all));
  const [min, max] = [ticks[0], ticks[ticks.length - 1]];
  const at = (value: number) => percent(value, min, max);
  const text = (step: Step) => (step.total ? write(step.to) : change(step.to - step.from));

  const points = steps.map((step, i) => ({
    x: ((i + 0.5) / steps.length) * 100,
    y: 100 - at(Math.max(step.from, step.to)),
    label: step.label,
    rows: [{ value: text(step), tone: step.tone }, ...(step.total ? [] : [{ value: write(step.to), label: words.balance }])],
  }));

  return (
    <ChartFrame
      data-slot="waterfall-chart"
      table={{ columns: [words.name, words.value, words.balance], rows: steps.map((step) => ({ label: step.label, cells: [text(step), write(step.to)] })) }}
      {...props}
    >
      <ChartAxes ticks={ticks} tickFormat={axisFormatter(format, locale, max)} height={height} across={steps.map((step, i) => ({ at: points[i].x, text: step.label }))}>
        <ChartPlot title={props.title} hint={words.hint} points={points} track="x" className="h-full">
          {(active) => (
            <>
              <ChartBand index={active} count={steps.length} />
              <ChartGrid ticks={ticks} />
              {steps.map((step, i) => (
                <div key={i} className="absolute inset-y-0 flex justify-center" style={{ left: `${(i / steps.length) * 100}%`, width: `${100 / steps.length}%` }}>
                  {i < steps.length - 1 && <span className="absolute left-1/2 h-px w-full bg-fg-subtle" style={{ bottom: `${at(step.to)}%` }} />}
                  <span
                    data-slot="bar"
                    className={cn("absolute w-3/5 max-w-6 bg-current", step.tone, step.up ? "rounded-t-sm" : "rounded-b-sm")}
                    style={{ bottom: `${at(Math.min(step.from, step.to))}%`, height: `max(2px, ${Math.abs(at(step.to) - at(step.from))}%)` }}
                  />
                </div>
              ))}
            </>
          )}
        </ChartPlot>
      </ChartAxes>
      <ChartLegend
        items={[
          { label: words.total, tone: seriesTone(0) },
          { label: words.up, tone: STATUS_TONES.success },
          { label: words.down, tone: STATUS_TONES.danger },
        ]}
      />
    </ChartFrame>
  );
}
