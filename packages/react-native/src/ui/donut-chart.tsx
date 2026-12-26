import { Fragment } from "react";
import Svg, { Circle, Path } from "react-native-svg";
import { ChartFrame, ChartLegend, ChartPlot, chartLabels, type ChartCardProps } from "@/lib/chart-parts";
import { arcPath, dim, formatter, polar, sum, useSeriesColor } from "@/lib/charts";
import { Box } from "./box";
import { Text } from "./text";

/** A name with one number: a part, a stage, a tile. */
export type ChartItem = { label: string; value: number };

export type DonutChartProps = ChartCardProps & {
  /** Up to five parts; combine the rest into "Other". */
  data: ChartItem[];
  /** The words under the total in the middle. */
  centerLabel?: string;
};

const R = 42;
const WIDTH = 12;
/** The space between two parts, as a share of the circle. */
const GAP = 1.5 / (2 * Math.PI * R);

/** The parts of one whole, with the total in the middle and every part named beside it. */
export function DonutChart({ data, centerLabel, format, locale, labels, ...props }: DonutChartProps) {
  const words = chartLabels(labels);
  const color = useSeriesColor();
  const write = formatter(format, locale);
  const share = formatter({ style: "percent" }, locale);
  const total = sum(data.map((d) => d.value));
  const parts = data.map((d, i) => ({ ...d, share: total ? d.value / total : 0, start: total ? sum(data.slice(0, i).map((p) => p.value)) / total : 0 }));

  const points = parts.map((part) => ({ ...polar(50, R, part.start + part.share / 2), label: part.label, rows: [{ value: write(part.value), label: share(part.share) }] }));

  return (
    <ChartFrame table={{ columns: [words.name, words.value, "%"], rows: parts.map((part) => ({ label: part.label, cells: [write(part.value), share(part.share)] })) }} {...props}>
      <Box row wrap align="center" justify="center" gapX={6} gapY={4}>
        <ChartPlot
          title={props.title}
          hint={words.hint}
          points={points}
          size={160}
          hit={(x, y) => {
            const turn = (Math.atan2(x - 50, 50 - y) / (2 * Math.PI) + 1) % 1;
            return Math.hypot(x - 50, y - 50) < R - WIDTH ? -1 : parts.findIndex((part) => turn >= part.start && turn < part.start + part.share);
          }}
        >
          {(active) => (
            <>
              <Svg width={160} height={160} viewBox="0 0 100 100">
                {parts.map((part, i) => (
                  <Fragment key={i}>
                    {part.share === 1 ? (
                      <Circle cx={50} cy={50} r={R} fill="none" stroke={color(i)} strokeWidth={WIDTH} />
                    ) : (
                      part.share > GAP && <Path d={arcPath(50, R, part.start, part.start + part.share - GAP)} fill="none" stroke={color(i)} strokeWidth={WIDTH} opacity={dim(active, i)} />
                    )}
                  </Fragment>
                ))}
              </Svg>
              <Box fill align="center" justify="center" pointerEvents="none">
                <Text variant="h3" role="presentation" maxFontSizeMultiplier={1.3}>
                  {write(total)}
                </Text>
                <Text variant="caption" color="fgMuted" maxFontSizeMultiplier={1.3}>
                  {centerLabel ?? words.total}
                </Text>
              </Box>
            </>
          )}
        </ChartPlot>
        <ChartLegend column items={parts.map((part, i) => ({ label: part.label, color: color(i), value: share(part.share) }))} style={{ flexGrow: 1, flexBasis: 128 }} />
      </Box>
    </ChartFrame>
  );
}
