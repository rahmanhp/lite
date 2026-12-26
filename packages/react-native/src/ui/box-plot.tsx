import { Circle, G, Line, Rect } from "react-native-svg";
import { ChartAxes, ChartBand, ChartCanvas, ChartFrame, ChartGrid, ChartPlot, chartLabels, type ChartCardProps, type ChartLabels } from "@/lib/chart-parts";
import { axisFormatter, formatter, niceTicks, percent, useSeriesColor } from "@/lib/charts";
import { useColors } from "@/lib/theme";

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
  /** Height of the plot. */
  height?: number;
  labels?: Partial<ChartLabels & typeof LABELS>;
};

/** How values are spread in each group. The box holds the middle half, the line in it is the median. */
export function BoxPlot({ data, height = 220, format, locale, labels, ...props }: BoxPlotProps) {
  const words = { ...LABELS, ...chartLabels(labels), ...labels };
  const colors = useColors();
  const color = useSeriesColor()(0);
  const write = formatter(format, locale);
  const all = data.flatMap((d) => [d.min, d.max, ...(d.outliers ?? [])]);
  const ticks = niceTicks(Math.min(...all), Math.max(...all));
  const [low, high] = [ticks[0]!, ticks[ticks.length - 1]!];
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
      table={{
        columns: [words.name, words.min, words.q1, words.median, words.q3, words.max, words.outliers],
        rows: data.map((d) => ({ label: d.label, cells: [...[d.min, d.q1, d.median, d.q3, d.max].map((value) => write(value)), list(d.outliers)] })),
      }}
      {...props}
    >
      <ChartAxes ticks={ticks} tickFormat={axisFormatter(format, locale, high)} height={height} across={data.map((d, i) => ({ at: points[i]!.x, text: d.label }))}>
        <ChartPlot title={props.title} hint={words.hint} points={points} h={height}>
          {(active, size) => {
            const band = size.width / data.length;
            const width = Math.min(32, band * 0.6);
            const y = (value: number) => size.height * (1 - at(value) / 100);
            return (
              <ChartCanvas {...size}>
                <ChartBand index={active} count={data.length} {...size} />
                <ChartGrid ticks={ticks} {...size} />
                {data.map((d, i) => {
                  const x = band * (i + 0.5);
                  const box = { x: x - width / 2, y: y(d.q3), width, height: Math.max(1, y(d.q1) - y(d.q3)), rx: 4 };
                  return (
                    <G key={i} stroke={color}>
                      <Line x1={x} x2={x} y1={y(d.max)} y2={y(d.min)} />
                      {[d.min, d.max].map((end, e) => (
                        <Line key={e} x1={x - 6} x2={x + 6} y1={y(end)} y2={y(end)} />
                      ))}
                      <Rect {...box} fill={colors.bg} />
                      <Rect {...box} fill={color} fillOpacity={0.2} />
                      <Line x1={x - width / 2} x2={x + width / 2} y1={y(d.median)} y2={y(d.median)} strokeWidth={2} />
                      {d.outliers?.map((value, o) => (
                        <Circle key={o} cx={x} cy={y(value)} r={3} fill={colors.bg} />
                      ))}
                    </G>
                  );
                })}
              </ChartCanvas>
            );
          }}
        </ChartPlot>
      </ChartAxes>
    </ChartFrame>
  );
}
