import { Circle, Line, Polygon } from "react-native-svg";
import { ChartCanvas, ChartFrame, ChartLegend, ChartPlot, chartLabels, type ChartCardProps } from "@/lib/chart-parts";
import { formatter, niceTicks, polar, useSeriesColor } from "@/lib/charts";
import { useColors } from "@/lib/theme";
import type { SeriesDatum } from "./area-chart";
import { Box } from "./box";
import { Text } from "./text";

export type RadarChartProps = ChartCardProps & {
  /** Up to three series, or the shapes hide each other. */
  series: string[];
  /** Three or more measures, all on the same scale. */
  data: SeriesDatum[];
  /** The value at the edge; by default a round number above the highest one. */
  max?: number;
};

const R = 38;
const RINGS = [0.25, 0.5, 0.75, 1];
const NAME = 96;

/** A few things scored on the same measures, to compare the shape of each. */
export function RadarChart({ series, data, max, format, locale, labels, ...props }: RadarChartProps) {
  const words = chartLabels(labels);
  const colors = useColors();
  const color = useSeriesColor();
  const write = formatter(format, locale);
  const top = max ?? niceTicks(0, Math.max(...data.flatMap((d) => d.values))).at(-1)!;
  const at = (i: number, value: number) => polar(50, R * Math.min(1, Math.max(0, value / top)), i / data.length);

  const points = data.map((d, i) => ({
    ...at(i, Math.max(...d.values)),
    label: d.label,
    rows: series.map((name, s) => ({ label: series.length > 1 ? name : undefined, value: write(d.values[s] ?? 0), color: color(s) })),
  }));

  return (
    <ChartFrame table={{ columns: [words.name, ...series], rows: data.map((d) => ({ label: d.label, cells: series.map((_, s) => write(d.values[s] ?? 0)) })) }} {...props}>
      <ChartPlot
        title={props.title}
        hint={words.hint}
        points={points}
        self="center"
        mb={-3}
        style={{ width: "100%", maxWidth: 260, aspectRatio: 1 }}
        hit={(x, y) => (Math.hypot(x - 50, y - 50) < 4 ? -1 : Math.round((Math.atan2(x - 50, 50 - y) / (2 * Math.PI) + 1) * data.length) % data.length)}
      >
        {(active, size) => {
          const unit = size.width / 100;
          const spot = (i: number, value: number) => ({ x: at(i, value).x * unit, y: at(i, value).y * unit });
          const shape = (value: (i: number) => number) => data.map((_, i) => `${spot(i, value(i)).x},${spot(i, value(i)).y}`).join(" ");
          return (
            <>
              <ChartCanvas {...size}>
                {RINGS.map((ring) => (
                  <Polygon key={ring} points={shape(() => top * ring)} fill="none" stroke={colors.line} />
                ))}
                {data.map((_, i) => (
                  <Line key={i} x1={50 * unit} y1={50 * unit} x2={spot(i, top).x} y2={spot(i, top).y} stroke={active === i ? colors.fgMuted : colors.line} />
                ))}
                {series.map((_, s) => (
                  <Polygon key={s} points={shape((i) => data[i]!.values[s] ?? 0)} fill={color(s)} fillOpacity={0.1} stroke={color(s)} strokeWidth={2} strokeLinejoin="round" />
                ))}
                {active !== null &&
                  series.map((_, s) => {
                    const dot = spot(active, data[active]!.values[s] ?? 0);
                    return <Circle key={s} cx={dot.x} cy={dot.y} r={5} fill={color(s)} stroke={colors.bg} strokeWidth={2} />;
                  })}
              </ChartCanvas>
              {data.map((d, i) => {
                const corner = polar(50, R + 4, i / data.length);
                const side = Math.round(corner.x - 50);
                const align = side > 5 ? "left" : side < -5 ? "right" : "center";
                const left = corner.x * unit - (align === "left" ? 0 : align === "right" ? NAME : NAME / 2);
                const above = corner.y < 30 ? 14 : corner.y > 70 ? 2 : 8;
                return (
                  <Box key={i} pointerEvents="none" w={NAME} style={{ position: "absolute", left, top: corner.y * unit - above }}>
                    <Text variant="caption" truncate align={align} color={active === i ? "fg" : "fgMuted"} maxFontSizeMultiplier={1.3}>
                      {d.label}
                    </Text>
                  </Box>
                );
              })}
            </>
          );
        }}
      </ChartPlot>
      {series.length > 1 && <ChartLegend justify="center" items={series.map((label, s) => ({ label, color: color(s) }))} />}
    </ChartFrame>
  );
}
