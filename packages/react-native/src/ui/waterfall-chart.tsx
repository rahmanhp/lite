import { Line, Path } from "react-native-svg";
import { ChartAxes, ChartBand, ChartCanvas, ChartFrame, ChartGrid, ChartLegend, ChartPlot, chartLabels, type ChartCardProps, type ChartLabels } from "@/lib/chart-parts";
import { axisFormatter, barPath, formatter, niceTicks, percent, useSeriesColor } from "@/lib/charts";
import { useColors } from "@/lib/theme";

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
  /** Height of the plot. */
  height?: number;
  labels?: Partial<ChartLabels & typeof LABELS>;
};

type Step = { label: string; total: boolean; from: number; to: number; up: boolean; color: string };

/** How a number got from its start to its end, one gain or loss at a time. */
export function WaterfallChart({ data, height = 200, format, locale, labels, ...props }: WaterfallChartProps) {
  const words = { ...LABELS, ...chartLabels(labels), ...labels };
  const colors = useColors();
  const series = useSeriesColor();
  const write = formatter(format, locale);
  const change = (value: number) => (value > 0 ? `+${write(value)}` : write(value));

  const steps = data.reduce<Step[]>((done, d) => {
    const before = done.at(-1)?.to ?? 0;
    const from = d.total ? 0 : before;
    const to = d.total ? (d.value ?? before) : before + (d.value ?? 0);
    const up = to >= from;
    const color = d.total ? series(0) : up ? colors.success : colors.danger;
    return [...done, { label: d.label, total: !!d.total, from, to, up, color }];
  }, []);
  const all = steps.flatMap((step) => [step.from, step.to]);
  const ticks = niceTicks(Math.min(0, ...all), Math.max(0, ...all));
  const [min, max] = [ticks[0]!, ticks[ticks.length - 1]!];
  const at = (value: number) => percent(value, min, max);
  const text = (step: Step) => (step.total ? write(step.to) : change(step.to - step.from));

  const points = steps.map((step, i) => ({
    x: ((i + 0.5) / steps.length) * 100,
    y: 100 - at(Math.max(step.from, step.to)),
    label: step.label,
    rows: [{ value: text(step), color: step.color }, ...(step.total ? [] : [{ value: write(step.to), label: words.balance }])],
  }));

  return (
    <ChartFrame
      table={{ columns: [words.name, words.value, words.balance], rows: steps.map((step) => ({ label: step.label, cells: [text(step), write(step.to)] })) }}
      {...props}
    >
      <ChartAxes ticks={ticks} tickFormat={axisFormatter(format, locale, max)} height={height} across={steps.map((step, i) => ({ at: points[i]!.x, text: step.label }))}>
        <ChartPlot title={props.title} hint={words.hint} points={points} h={height}>
          {(active, size) => {
            const band = size.width / steps.length;
            const width = Math.min(24, band * 0.6);
            const y = (value: number) => size.height * (1 - at(value) / 100);
            return (
              <ChartCanvas {...size}>
                <ChartBand index={active} count={steps.length} {...size} />
                <ChartGrid ticks={ticks} {...size} />
                {steps.slice(0, -1).map((step, i) => (
                  <Line key={i} x1={band * (i + 0.5)} x2={band * (i + 1.5)} y1={y(step.to)} y2={y(step.to)} stroke={colors.fgSubtle} />
                ))}
                {steps.map((step, i) => (
                  <Path
                    key={i}
                    d={barPath(band * (i + 0.5) - width / 2, y(Math.max(step.from, step.to)), width, Math.max(2, Math.abs(y(step.to) - y(step.from))), step.up ? "top" : "bottom")}
                    fill={step.color}
                  />
                ))}
              </ChartCanvas>
            );
          }}
        </ChartPlot>
      </ChartAxes>
      <ChartLegend
        items={[
          { label: words.total, color: series(0) },
          { label: words.up, color: colors.success },
          { label: words.down, color: colors.danger },
        ]}
      />
    </ChartFrame>
  );
}
