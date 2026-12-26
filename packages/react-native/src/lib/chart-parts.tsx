import { shadow } from "@liteds/tokens-react-native";
import { useState, type ReactNode } from "react";
import { ScrollView, type LayoutChangeEvent } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Svg, { G, Line, Rect } from "react-native-svg";
import { Box, type BoxProps } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { percent, type ChartFormat } from "./charts";
import { useColors } from "./theme";

/**
 * Shared parts of the charts: the card with its title, legend and table, the axes, and the plot that shows the values
 * of a mark on a tap, while a finger moves over it, and to screen readers.
 */

const LABELS = {
  /** Read after the title by a screen reader. */
  hint: "Swipe up or down to read the values",
  name: "Name",
  value: "Value",
  total: "Total",
};
export type ChartLabels = typeof LABELS;
export const chartLabels = (labels?: Partial<ChartLabels>): ChartLabels => ({ ...LABELS, ...labels });

/** Props that every chart in a card takes. */
export type ChartCardProps = Omit<BoxProps, "children"> & {
  /** Says what the chart measures, such as "Visitors". */
  title: string;
  /** One line under the title, such as the period. */
  description?: string;
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  format?: ChartFormat;
  locale?: string;
  /** Shows the table with the numbers under the chart. */
  showTable?: boolean;
  /** Replaces the built-in words. */
  labels?: Partial<ChartLabels>;
};

export type ChartTableData = { columns: string[]; rows: { label: string; cells: string[] }[] };

type ChartFrameProps = Omit<ChartCardProps, "format" | "locale" | "labels"> & { table?: ChartTableData; children: ReactNode };

/** The card: title, plot, legend and the table with every number. */
export function ChartFrame({ title, description, showTable, table, children, ...props }: ChartFrameProps) {
  return (
    <Box gap={4} p={5} bg="bg" radius="card" border {...props}>
      <Box gap={0.5}>
        <Text variant="small" weight="semibold">
          {title}
        </Text>
        {description && (
          <Text variant="caption" color="fgMuted">
            {description}
          </Text>
        )}
      </Box>
      {children}
      {showTable && table && <ChartTable {...table} />}
    </Box>
  );
}

function ChartTable({ columns, rows }: ChartTableData) {
  const cell = (text: string, i: number, head: boolean) => (
    <Box key={i} role={head ? "columnheader" : i === 0 ? "rowheader" : "cell"} py={1.5} style={{ flexGrow: 1, flexBasis: i === 0 ? 96 : 64 }}>
      <Text variant="caption" tabular align={i === 0 ? "left" : "right"} weight={head ? "medium" : "regular"} color={!head && i === 0 ? "fg" : "fgMuted"}>
        {text}
      </Text>
    </Box>
  );
  return (
    <ScrollView horizontal contentContainerStyle={{ flexGrow: 1 }}>
      <Box role="table" style={{ flexGrow: 1 }}>
        <Box row gap={3} role="row" align="end">
          {columns.map((column, i) => cell(column, i, true))}
        </Box>
        {rows.map((row, r) => (
          <Box key={r}>
            <Box h={1} bg="line" />
            <Box row gap={3} role="row">
              {[row.label, ...row.cells].map((text, i) => cell(text, i, false))}
            </Box>
          </Box>
        ))}
      </Box>
    </ScrollView>
  );
}

export type LegendItem = { label: string; color: string; value?: string; hollow?: boolean };

/** Names of the series. Screen readers get the same names from the plot. */
export function ChartLegend({ items, column, ...props }: { items: LegendItem[]; column?: boolean } & Omit<BoxProps, "children">) {
  return (
    <Box aria-hidden row={!column} wrap={!column} gapX={4} gapY={1.5} {...props}>
      {items.map((item, i) => (
        <Box key={i} row align="center" gap={1.5}>
          <Box size={8} radius="sm" bg={item.hollow ? undefined : item.color} border={item.color} />
          <Text variant="caption" color="fgMuted" style={column && { flex: 1 }}>
            {item.label}
          </Text>
          {item.value && (
            <Text variant="caption" weight="medium" tabular>
              {item.value}
            </Text>
          )}
        </Box>
      ))}
    </Box>
  );
}

/** A mark or a position on the axis that can be read: where its tooltip sits (in percent of the plot) and what it says. */
export type ChartPoint = { x: number; y: number; label: string; rows: { label?: string; value: string; color?: string }[] };
export type PlotSize = { width: number; height: number };

type ChartPlotProps = Omit<BoxProps, "children"> & {
  title: string;
  hint: string;
  points: ChartPoint[];
  /** What a finger picks: the nearest point across, down or both ways, or the mark that `hit` finds. */
  track?: "x" | "y" | "xy";
  /** Finds the mark under a place in percent of the plot, or -1. */
  hit?: (x: number, y: number) => number;
  /** Draws the marks, once the plot knows its size. */
  children: (active: number | null, size: PlotSize) => ReactNode;
};

const NEAR = 32;
const TIP = 220;

/** The plot: finds the active point and shows its tooltip. It stays after the finger leaves; a tap on the same mark closes it. */
export function ChartPlot({ title, hint, points, track = "x", hit, children, ...props }: ChartPlotProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const [size, setSize] = useState<PlotSize | null>(null);
  const active = picked !== null && picked < points.length ? picked : null;
  const point = active === null ? null : points[active]!;

  const find = (left: number, top: number) => {
    if (!size) return null;
    if (hit) {
      const index = hit((left / size.width) * 100, (top / size.height) * 100);
      return index < 0 ? null : index;
    }
    const distances = points.map((p) =>
      Math.hypot(track === "y" ? 0 : (p.x / 100) * size.width - left, track === "x" ? 0 : (p.y / 100) * size.height - top),
    );
    const nearest = Math.min(...distances);
    return points.length === 0 || (track === "xy" && nearest > NEAR) ? null : distances.indexOf(nearest);
  };
  const tap = Gesture.Tap()
    .runOnJS(true)
    .onEnd((event) => {
      const next = find(event.x, event.y);
      setPicked(next === active ? null : next);
    });
  // Starts with a move to the side, so the page still scrolls from here.
  const pan = Gesture.Pan()
    .runOnJS(true)
    .activeOffsetX([-8, 8])
    .failOffsetY([-12, 12])
    .onUpdate((event) => setPicked((now) => find(event.x, event.y) ?? now));

  const move = (by: number) => setPicked(active === null ? 0 : Math.min(points.length - 1, Math.max(0, active + by)));
  const text = point && `${point.label}: ${point.rows.map((row) => [row.label, row.value].filter(Boolean).join(" ")).join(", ")}`;

  return (
    <GestureDetector gesture={Gesture.Race(pan, tap)}>
      <Box
        accessible
        role="slider"
        aria-label={`${title}. ${hint}`}
        aria-valuemin={0}
        aria-valuemax={Math.max(0, points.length - 1)}
        aria-valuenow={active ?? 0}
        aria-valuetext={text ?? undefined}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => move(event.nativeEvent.actionName === "increment" ? 1 : -1)}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          setSize((now) => (now?.width === width && now.height === height ? now : { width, height }));
        }}
        {...props}
      >
        {size && size.width > 0 && children(active, size)}
        {size && point && <ChartTooltip point={point} size={size} />}
      </Box>
    </GestureDetector>
  );
}

function ChartTooltip({ point, size }: { point: ChartPoint; size: PlotSize }) {
  const x = (point.x / 100) * size.width;
  const y = (point.y / 100) * size.height;
  const roomy = size.width >= TIP;
  const left = roomy ? Math.min(size.width - TIP, Math.max(0, x - TIP / 2)) : Math.max(30, x) - TIP / 2;
  const align = !roomy ? "center" : x < TIP / 2 ? "start" : x > size.width - TIP / 2 ? "end" : "center";
  return (
    <Box pointerEvents="none" align={align} style={{ position: "absolute", zIndex: 1, width: TIP, left, ...(point.y < 12 ? { top: y + 12 } : { bottom: size.height - y + 12 }) }}>
      <Box gap={1} px={2.5} py={2} bg="bg" radius="md" border style={{ boxShadow: shadow.md }}>
        <Text variant="caption" color="fgMuted">
          {point.label}
        </Text>
        {point.rows.map((row, i) => (
          <Box key={i} row align="center" gap={2}>
            {row.color && <Box w={10} h={2} radius="full" bg={row.color} />}
            <Text variant="caption" weight="semibold" tabular>
              {row.value}
            </Text>
            {row.label && (
              <Text variant="caption" color="fgMuted">
                {row.label}
              </Text>
            )}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

/** Marks near the edge are wider than the plot: the drawing gets this much room around it. */
const EDGE = 12;

/** A drawing over the plot, in dp from its top left corner. */
export function ChartCanvas({ width, height, children }: PlotSize & { children: ReactNode }) {
  return (
    <Box pointerEvents="none" style={{ position: "absolute", left: -EDGE, top: -EDGE }}>
      <Svg width={width + 2 * EDGE} height={height + 2 * EDGE}>
        <G x={EDGE} y={EDGE}>
          {children}
        </G>
      </Svg>
    </Box>
  );
}

export type AxisLabel = { at: number; text: string };

type ChartAxesProps = {
  /** Ticks of the vertical axis, lowest first and evenly spaced. */
  ticks: number[];
  tickFormat: (value: number) => string;
  /** Labels under the plot, placed in percent. */
  across: AxisLabel[];
  /** Height of the plot. */
  height: number;
  /** Leaves out labels where they do not fit. For points in time, not for names. */
  thin?: boolean;
  children: ReactNode;
};

const MAX_ACROSS = 7;
const LINE = 16;
/** Text beside a drawing grows with the text size of the device, but not so far that it covers the drawing. */
const GROW = 1.3;

/** Numbers on the left and labels underneath. Long rows of labels show every second, third… one. */
export function ChartAxes({ ticks, tickFormat, across, height, thin = false, children }: ChartAxesProps) {
  const [width, setWidth] = useState(280);
  const longest = Math.max(0, ...across.map((label) => label.text.length)) * 6.2 + 10;
  const fits = Math.max(1, thin ? Math.min(MAX_ACROSS, Math.floor(width / longest)) : MAX_ACROSS);
  const every = Math.ceil(across.length / fits);
  const shown = across.filter((_, i) => i % every === 0);
  // A little wider than its place: the names beside it are rarely as long.
  const room = (width / Math.max(across.length, 1)) * every + 6;
  return (
    <Box row gap={3} pt={1.5}>
      <Box aria-hidden justify="between" style={{ flexDirection: "column-reverse", height: height + LINE, marginVertical: -LINE / 2 }}>
        {ticks.map((tick) => (
          <Text key={tick} variant="caption" color="fgMuted" tabular align="right" maxFontSizeMultiplier={GROW} style={{ lineHeight: LINE }}>
            {tickFormat(tick)}
          </Text>
        ))}
      </Box>
      <Box flex gap={2}>
        {children}
        <Box aria-hidden h={LINE} onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}>
          {shown.map((label, i) => {
            const center = (label.at / 100) * width;
            const edge = label.at < 3 ? "left" : label.at > 97 ? "right" : "center";
            const left = edge === "left" ? 0 : edge === "right" ? width - room : center - room / 2;
            return (
              <Text key={i} variant="caption" color="fgMuted" truncate align={edge} maxFontSizeMultiplier={GROW} style={{ position: "absolute", left, width: room }}>
                {label.text}
              </Text>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}

/** Hairlines at the ticks; the one at zero is stronger. */
export function ChartGrid({ ticks, width, height }: { ticks: number[] } & PlotSize) {
  const colors = useColors();
  const [min, max] = [ticks[0]!, ticks[ticks.length - 1]!];
  return ticks.map((tick) => {
    const y = height * (1 - percent(tick, min, max) / 100);
    return <Line key={tick} x1={0} x2={width} y1={y} y2={y} stroke={tick === 0 ? colors.lineStrong : colors.line} />;
  });
}

/** The column behind the active band of a bar-like chart. */
export function ChartBand({ index, count, width, height }: { index: number | null; count: number } & PlotSize) {
  const colors = useColors();
  if (index === null) return null;
  return <Rect x={(index / count) * width} y={0} width={width / count} height={height} rx={4} fill={colors.muted} />;
}
