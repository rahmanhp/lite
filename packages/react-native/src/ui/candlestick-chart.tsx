import { G, Line, Rect } from "react-native-svg";
import { ChartAxes, ChartBand, ChartCanvas, ChartFrame, ChartGrid, ChartLegend, ChartPlot, chartLabels, type ChartCardProps, type ChartLabels } from "@/lib/chart-parts";
import { axisFormatter, formatter, niceTicks, percent } from "@/lib/charts";
import { useColors } from "@/lib/theme";

const LABELS = { open: "Open", high: "High", low: "Low", close: "Close", up: "Up", down: "Down" };

export type Candle = { label: string; open: number; high: number; low: number; close: number };

export type CandlestickChartProps = Omit<ChartCardProps, "labels"> & {
  data: Candle[];
  /** Height of the plot. */
  height?: number;
  labels?: Partial<ChartLabels & typeof LABELS>;
};

/** The open, high, low and close of a price per day. Days up are hollow, days down are filled. */
export function CandlestickChart({ data, height = 220, format, locale, labels, ...props }: CandlestickChartProps) {
  const words = { ...LABELS, ...chartLabels(labels), ...labels };
  const colors = useColors();
  const write = formatter(format, locale);
  const ticks = niceTicks(Math.min(...data.map((d) => d.low)), Math.max(...data.map((d) => d.high)));
  const [min, max] = [ticks[0]!, ticks[ticks.length - 1]!];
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
      table={{ columns: [words.name, words.open, words.high, words.low, words.close], rows: data.map((d) => ({ label: d.label, cells: [d.open, d.high, d.low, d.close].map((value) => write(value)) })) }}
      {...props}
    >
      <ChartAxes thin ticks={ticks} tickFormat={axisFormatter(format, locale, max)} height={height} across={data.map((d, i) => ({ at: points[i]!.x, text: d.label }))}>
        <ChartPlot title={props.title} hint={words.hint} points={points} h={height}>
          {(active, size) => {
            const band = size.width / data.length;
            const width = Math.min(12, band * 0.6);
            const y = (value: number) => size.height * (1 - at(value) / 100);
            return (
              <ChartCanvas {...size}>
                <ChartBand index={active} count={data.length} {...size} />
                <ChartGrid ticks={ticks} {...size} />
                {data.map((d, i) => {
                  const up = d.close >= d.open;
                  const color = up ? colors.success : colors.danger;
                  const x = band * (i + 0.5);
                  return (
                    <G key={i}>
                      <Line x1={x} x2={x} y1={y(d.high)} y2={y(d.low)} stroke={color} />
                      <Rect x={x - width / 2} y={y(Math.max(d.open, d.close))} width={width} height={Math.max(1, Math.abs(y(d.close) - y(d.open)))} fill={up ? colors.bg : color} stroke={color} />
                    </G>
                  );
                })}
              </ChartCanvas>
            );
          }}
        </ChartPlot>
      </ChartAxes>
      <ChartLegend
        items={[
          { label: words.up, color: colors.success, hollow: true },
          { label: words.down, color: colors.danger },
        ]}
      />
    </ChartFrame>
  );
}
