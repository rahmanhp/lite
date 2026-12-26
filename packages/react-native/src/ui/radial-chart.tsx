import Svg, { Circle, G, Path } from "react-native-svg";
import { ChartFrame, ChartLegend, ChartPlot, chartLabels, type ChartCardProps } from "@/lib/chart-parts";
import { arcPath, dim, formatter, polar, useSeriesColor } from "@/lib/charts";
import { Box } from "./box";
import type { ChartItem } from "./donut-chart";

export type RadialChartProps = ChartCardProps & {
  /** Up to four rings, the first one outside. */
  data: ChartItem[];
  /** The value of a full ring. */
  max?: number;
};

const OUTER = 45;
const STEP = 11;
const WIDTH = 7;

/** A few values against the same whole, each as its own ring. */
export function RadialChart({ data, max = 100, format, locale, labels, ...props }: RadialChartProps) {
  const words = chartLabels(labels);
  const color = useSeriesColor();
  const write = formatter(format, locale);
  const rings = data.map((d, i) => ({ ...d, radius: OUTER - i * STEP, share: Math.min(1, Math.max(0, d.value / max)) }));

  return (
    <ChartFrame table={{ columns: [words.name, words.value], rows: data.map((d) => ({ label: d.label, cells: [write(d.value)] })) }} {...props}>
      <Box row wrap align="center" justify="center" gapX={6} gapY={4}>
        <ChartPlot
          title={props.title}
          hint={words.hint}
          size={160}
          points={rings.map((ring) => ({ ...polar(50, ring.radius, ring.share), label: ring.label, rows: [{ value: write(ring.value) }] }))}
          hit={(x, y) => rings.findIndex((ring) => Math.abs(Math.hypot(x - 50, y - 50) - ring.radius) <= STEP / 2)}
        >
          {(active) => (
            <Svg width={160} height={160} viewBox="0 0 100 100">
              {rings.map((ring, i) => (
                <G key={i} opacity={dim(active, i)} strokeWidth={WIDTH} stroke={color(i)} fill="none">
                  <Circle cx={50} cy={50} r={ring.radius} strokeOpacity={ring.share === 1 ? 1 : 0.15} />
                  {ring.share > 0 && ring.share < 1 && <Path d={arcPath(50, ring.radius, 0, ring.share)} strokeLinecap="round" />}
                </G>
              ))}
            </Svg>
          )}
        </ChartPlot>
        <ChartLegend column items={data.map((d, i) => ({ label: d.label, color: color(i), value: write(d.value) }))} style={{ flexGrow: 1, flexBasis: 128 }} />
      </Box>
    </ChartFrame>
  );
}
