import { useState } from "react";
import { Rect } from "react-native-svg";
import { ChartCanvas, ChartFrame, ChartPlot, chartLabels, type ChartCardProps, type ChartLabels } from "@/lib/chart-parts";
import { formatter } from "@/lib/charts";
import { alpha, useColors } from "@/lib/theme";
import { Box } from "./box";
import { Text } from "./text";

const LABELS = { less: "Less", more: "More" };

export type HeatmapProps = Omit<ChartCardProps, "labels"> & {
  /** Names across the top, such as hours. */
  columns: string[];
  /** A row per name; `null` leaves a cell empty. */
  rows: { label: string; values: (number | null)[] }[];
  /** Writes the number in every cell. Use it with five columns or fewer. */
  showValues?: boolean;
  labels?: Partial<ChartLabels & typeof LABELS>;
};

/** Five steps of one color, light to dark. Text reads well on each of them in Light and Dark. */
const STEPS = [0.1, 0.25, 0.45, 0.6, 1];
const GROW = 1.3;

/** A grid where a darker cell is a higher number, to find busy hours or how groups come back over time. */
export function Heatmap({ columns, rows, showValues = false, format, locale, labels, ...props }: HeatmapProps) {
  const words = { ...LABELS, ...chartLabels(labels), ...labels };
  const colors = useColors();
  const [width, setWidth] = useState(280);
  const write = formatter(format, locale);
  const values = rows.flatMap((row) => row.values.filter((value) => value !== null));
  const low = Math.min(...values);
  const high = Math.max(...values);
  const step = (value: number) => (high === low ? 0 : Math.min(STEPS.length - 1, Math.floor(((value - low) / (high - low)) * STEPS.length)));
  const line = showValues ? 36 : 28;
  const cell = width / columns.length;
  const every = Math.max(1, Math.ceil((Math.max(...columns.map((column) => column.length)) * 6.5 + 4) / cell));

  const points = rows.flatMap((row, r) =>
    columns.map((column, c) => ({
      x: ((c + 0.5) / columns.length) * 100,
      y: ((r + 0.5) / rows.length) * 100,
      label: `${row.label}, ${column}`,
      rows: [{ value: row.values[c] == null ? "–" : write(row.values[c]) }],
    })),
  );

  return (
    <ChartFrame
      table={{ columns: [words.name, ...columns], rows: rows.map((row) => ({ label: row.label, cells: columns.map((_, c) => (row.values[c] == null ? "–" : write(row.values[c]))) })) }}
      {...props}
    >
      <Box row gap={3}>
        <Box aria-hidden mt={5.5}>
          {rows.map((row, r) => (
            <Box key={r} h={line} justify="center">
              <Text variant="caption" color="fgMuted" maxFontSizeMultiplier={GROW}>
                {row.label}
              </Text>
            </Box>
          ))}
        </Box>
        <Box flex gap={1.5}>
          <Box row aria-hidden h={16} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
            {columns.map(
              (column, c) =>
                c % every === 0 && (
                  <Text key={c} variant="caption" color="fgMuted" align={every > 1 ? "left" : "center"} numberOfLines={1} maxFontSizeMultiplier={GROW} style={{ width: cell * every }}>
                    {column}
                  </Text>
                ),
            )}
          </Box>
          <ChartPlot
            title={props.title}
            hint={words.hint}
            points={points}
            h={line * rows.length}
            hit={(x, y) => {
              const [c, r] = [Math.floor((x / 100) * columns.length), Math.floor((y / 100) * rows.length)];
              return rows[r]?.values[c] == null ? -1 : r * columns.length + c;
            }}
          >
            {(active, size) => {
              const w = size.width / columns.length;
              return (
                <>
                  <ChartCanvas {...size}>
                    {rows.flatMap((row, r) =>
                      row.values.map((value, c) => {
                        const index = r * columns.length + c;
                        const picked = active === index;
                        if (value === null) return null;
                        return (
                          <Rect
                            key={index}
                            x={c * w + 1}
                            y={r * line + 1}
                            width={w - 2}
                            height={line - 2}
                            rx={4}
                            fill={alpha(colors.primary, STEPS[step(value)]!)}
                            stroke={picked ? colors.fg : undefined}
                            strokeWidth={picked ? 2 : 0}
                          />
                        );
                      }),
                    )}
                  </ChartCanvas>
                  {showValues &&
                    rows.map((row, r) => (
                      <Box key={r} row h={line} align="center" pointerEvents="none">
                        {columns.map((_, c) => {
                          const value = row.values[c];
                          return (
                            <Text key={c} variant="caption" tabular align="center" color={value != null && step(value) === 4 ? "primaryFg" : "fg"} numberOfLines={1} maxFontSizeMultiplier={GROW} style={{ width: w }}>
                              {value == null ? "" : write(value)}
                            </Text>
                          );
                        })}
                      </Box>
                    ))}
                </>
              );
            }}
          </ChartPlot>
          <Box row aria-hidden align="center" justify="end" gap={1}>
            <Text variant="caption" color="fgMuted">
              {words.less}
            </Text>
            {STEPS.map((share) => (
              <Box key={share} size={12} radius="sm" bg={alpha(colors.primary, share)} />
            ))}
            <Text variant="caption" color="fgMuted">
              {words.more}
            </Text>
          </Box>
        </Box>
      </Box>
    </ChartFrame>
  );
}
