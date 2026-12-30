import { useRef, useState, type ComponentRef } from "react";
import { AccessibilityInfo, ScrollView, StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Svg, { Path } from "react-native-svg";
import { useControlled } from "@/lib/controlled";
import { daysBetween, parseLocal, TONES, type DataTone } from "@/lib/data";
import { addDays, dayKey, startOfWeek } from "@/lib/dates";
import { fill } from "@/lib/fill";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Pressable } from "./pressable";
import { Text } from "./text";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

const LABELS = {
  chart: "Schedule",
  tasks: "Tasks",
  zoom: "Zoom",
  day: "Days",
  week: "Weeks",
  month: "Months",
  today: "Today",
  bar: "{name}, {start} to {end}",
  progress: "{percent}% done",
  after: "after {names}",
  /** The actions of a screen reader. */
  earlier: "A day earlier",
  later: "A day later",
  shorter: "A day shorter",
  longer: "A day longer",
};
export type GanttZoom = "day" | "week" | "month";
export type GanttTask = {
  id: string;
  name: string;
  /** First and last day, such as "2026-12-25". */
  start: string;
  end: string;
  tone?: DataTone;
  /** From 0 to 100. */
  progress?: number;
  /** Ids of the tasks that must be done first. A line runs from each of them. */
  after?: readonly string[];
  /** Tasks with the same group sit under one heading. */
  group?: string;
  /** One day that matters, drawn as a diamond. */
  milestone?: boolean;
};
export type GanttProps = Omit<BoxProps, "children"> & {
  tasks?: readonly GanttTask[];
  defaultTasks?: readonly GanttTask[];
  /** Lets people move tasks and change their end. */
  onTasksChange?: (tasks: readonly GanttTask[]) => void;
  zoom?: GanttZoom;
  defaultZoom?: GanttZoom;
  onZoomChange?: (zoom: GanttZoom) => void;
  onTaskSelect?: (task: GanttTask) => void;
  /** Today, as "2026-12-25". */
  today?: string;
  /** Tasks can't be moved. */
  readOnly?: boolean;
  locale?: string;
  labels?: Partial<typeof LABELS>;
};
type Part = "move" | "end";
/** The width of a day at each zoom, the height of a row and of the dates, in dp. */
const DAY = { day: 40, week: 16, month: 5 };
const ROW = 44;
const HEAD = 56;
/** How long to hold a bar before it moves, in milliseconds: a quick swipe scrolls. */
const HOLD = 250;

const shift = (task: GanttTask, part: Part, days: number): GanttTask => {
  const [start, end] = [parseLocal(task.start), parseLocal(task.end)];
  if (part === "move" || task.milestone) return { ...task, start: dayKey(addDays(start, days)), end: dayKey(addDays(end, days)) };
  return { ...task, end: dayKey(addDays(end, Math.max(days, daysBetween(end, start)))) };
};

/** Tasks as bars on a line of days, with what waits for what. Hold a bar to move it, or hold its end to make it longer. */
export function Gantt({ tasks: tasksProp, defaultTasks = [], onTasksChange, zoom: zoomProp, defaultZoom = "week", onZoomChange, onTaskSelect, today, readOnly = false, locale = "en-US", labels, ...props }: GanttProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const [tasks, setTasks] = useControlled(tasksProp, defaultTasks, onTasksChange);
  const [zoom, setZoom] = useControlled(zoomProp, defaultZoom, onZoomChange);
  const [now] = useState(() => parseLocal(today ?? dayKey(new Date())));
  /** The bar under the finger and how many days it has moved. */
  const [drag, setDrag] = useState<{ id: string; part: Part; days: number } | null>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const width = DAY[zoom];
  const write = (options: Intl.DateTimeFormatOptions) => (date: Date) => new Intl.DateTimeFormat(locale, options).format(date);
  const short = write({ day: "numeric", month: "short" });
  const monthName = write({ month: "long", year: "numeric" });
  const monthShort = write({ month: "short" });
  const live = drag ? tasks.map((task) => (task.id === drag.id ? shift(task, drag.part, drag.days) : task)) : tasks;
  const nameOf = (task: GanttTask) => fill(l.bar, { name: task.name, start: short(parseLocal(task.start)), end: short(parseLocal(task.end)) });
  const change = (id: string, part: Part, days: number) => setTasks(tasks.map((task) => (task.id === id ? shift(task, part, days) : task)));

  // The days in view: whole weeks around the tasks. They follow the saved tasks, so nothing jumps during a drag.
  const firsts = tasks.map((task) => parseLocal(task.start).getTime());
  const lasts = tasks.map((task) => parseLocal(task.end).getTime());
  const from = startOfWeek(addDays(firsts.length ? new Date(Math.min(...firsts)) : now, -3), 1);
  const to = addDays(startOfWeek(addDays(lasts.length ? new Date(Math.max(...lasts)) : now, 10), 1), 6);
  const total = daysBetween(from, to) + 1;
  const x = (date: Date) => daysBetween(from, date) * width;
  const days = Array.from({ length: total }, (_, i) => addDays(from, i));
  const months = days.filter((day, i) => i === 0 || day.getDate() === 1);
  const ticks = zoom === "day" ? days : days.filter((day) => (zoom === "week" ? day.getDay() === 1 : day.getDate() === 1));

  // Rows: a heading before each group, then its tasks.
  const rows: ({ heading: string } | { task: GanttTask })[] = [];
  live.forEach((task, i) => {
    if (task.group && task.group !== live[i - 1]?.group) rows.push({ heading: task.group });
    rows.push({ task });
  });
  const top = new Map(rows.map((row, i) => ["task" in row ? row.task.id : `heading-${row.heading}`, i * ROW]));
  const span = (task: GanttTask) => ({ left: x(parseLocal(task.start)), right: x(parseLocal(task.end)) + width });
  const toNow = () => scroll.current?.scrollTo?.({ x: Math.max(0, x(now) - 60), animated: false });

  const hold = (task: GanttTask, part: Part) =>
    Gesture.Pan()
      .enabled(!readOnly)
      .runOnJS(true)
      .activateAfterLongPress(HOLD)
      .onStart(() => setDrag({ id: task.id, part, days: 0 }))
      .onUpdate((event) => {
        const next = Math.round(event.translationX / width);
        setDrag((old) => (old && old.days !== next ? { ...old, days: next } : old));
      })
      .onEnd((event, success) => {
        const moved = Math.round(event.translationX / width);
        if (success && moved) change(task.id, part, moved);
      })
      .onFinalize(() => setDrag(null));
  const line = { borderColor: colors.line } as const;
  return (
    <Box radius="card" border style={{ overflow: "hidden" }} role="region" aria-label={l.chart} {...props}>
      <Box row align="center" justify="between" gap={3} p={3} style={{ borderBottomWidth: 1, ...line }}>
        <Text variant="h5" style={{ paddingLeft: 4 }}>
          {l.chart}
        </Text>
        <ToggleGroup size="sm" aria-label={l.zoom} value={zoom} onValueChange={(next) => next && setZoom(next as GanttZoom)}>
          {(["day", "week", "month"] as const).map((item) => (
            <ToggleGroupItem key={item} value={item}>
              {l[item]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Box>
      <Box row>
        {/* The bars say the names too, so screen readers skip this column. */}
        <Box w={116} aria-hidden style={{ borderRightWidth: 1, paddingTop: HEAD, ...line }}>
          {rows.map((row) =>
            "heading" in row ? (
              <Box key={`heading-${row.heading}`} h={ROW} px={3} pb={2} justify="end">
                <Text variant="caption" weight="semibold" color="fgMuted" truncate>
                  {row.heading}
                </Text>
              </Box>
            ) : (
              <Box key={row.task.id} row align="center" gap={2} h={ROW} px={3}>
                <Box size={8} radius="full" bg={TONES[row.task.tone ?? "blue"].solid} />
                <Box flex>
                  <Text variant="caption" numberOfLines={2}>
                    {row.task.name}
                  </Text>
                </Box>
              </Box>
            ),
          )}
        </Box>
        <ScrollView ref={scroll} key={zoom} horizontal scrollEnabled={!drag} onLayout={toNow}>
          <View style={{ width: total * width, height: HEAD + rows.length * ROW }}>
            <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
              <View style={{ height: HEAD, borderBottomWidth: 1, ...line }}>
                {zoom !== "month" &&
                  months.map((day, i) => {
                    const next = months[i + 1];
                    const room = (next ? x(next) : total * width) - x(day);
                    return room > 32 ? (
                      <Text key={dayKey(day)} variant="caption" weight="medium" truncate style={{ position: "absolute", top: 8, left: x(day), width: room, paddingHorizontal: 6 }}>
                        {room > 120 ? monthName(day) : monthShort(day)}
                      </Text>
                    ) : null;
                  })}
                {/* The Today label takes the place of the dates under it. */}
                {ticks
                  .filter((day) => Math.abs(x(day) + (zoom === "day" ? 0 : 12) - x(now)) > 34)
                  .map((day) => (
                    <Text key={dayKey(day)} variant="caption" color="fgMuted" tabular align={zoom === "day" ? "center" : "left"} style={{ position: "absolute", bottom: 6, left: x(day), ...(zoom === "day" ? { width } : { paddingHorizontal: 6 }) }}>
                      {zoom === "month" ? monthShort(day) : day.getDate()}
                    </Text>
                  ))}
              </View>
              <View style={{ flex: 1 }}>
                {zoom !== "month" && days.filter((day) => day.getDay() === 6).map((day) => <View key={dayKey(day)} style={{ position: "absolute", top: 0, bottom: 0, left: x(day), width: width * 2, backgroundColor: colors.surface }} />)}
                {ticks.map((day) => (
                  <View key={dayKey(day)} style={{ position: "absolute", top: 0, bottom: 0, left: x(day), width: 1, backgroundColor: colors.line }} />
                ))}
              </View>
            </View>
            <Svg aria-hidden pointerEvents="none" width={total * width} height={rows.length * ROW} style={{ position: "absolute", top: HEAD }}>
              {live.flatMap((task) =>
                (task.after ?? []).map((id) => {
                  const before = live.find((item) => item.id === id);
                  if (!before) return null;
                  const [x1, y1] = [span(before).right, (top.get(id) ?? 0) + ROW / 2];
                  const [x2, y2] = [span(task).left, (top.get(task.id) ?? 0) + ROW / 2];
                  // Straight down where there is room between the two, around the end of the first where there is not.
                  const middle = y1 + ((y2 > y1 ? 1 : -1) * ROW) / 2;
                  const path = x2 - x1 >= 16 ? `M${x1} ${y1}H${x1 + 8}V${y2}H${x2 - 3}` : `M${x1} ${y1}h8V${middle}H${x2 - 10}V${y2}H${x2 - 3}`;
                  return <Path key={`${id}-${task.id}`} d={`${path}M${x2 - 6} ${y2 - 3}l4 3l-4 3`} stroke={colors.fgMuted} strokeWidth={1.25} strokeLinejoin="round" strokeLinecap="round" fill="none" />;
                }),
              )}
            </Svg>
            {daysBetween(from, now) >= 0 && daysBetween(now, to) >= 0 && (
              <View aria-hidden pointerEvents="none" style={{ position: "absolute", top: 34, bottom: 0, left: x(now) + width / 2 - 30, width: 60, alignItems: "center" }}>
                <Box px={1.5} radius="sm" bg="dangerSolid">
                  <Text variant="captionSm" weight="medium" color="primaryFg" allowFontScaling={false}>
                    {l.today}
                  </Text>
                </Box>
                <Box flex w={2} bg="danger" />
              </View>
            )}
            {live.map((task) => {
              const { left, right } = span(task);
              const { bg, fg, solid } = TONES[task.tone ?? "blue"];
              const active = drag?.id === task.id;
              const names = (task.after ?? []).flatMap((id) => live.find((item) => item.id === id)?.name ?? []);
              const label = [nameOf(task), task.progress !== undefined && fill(l.progress, { percent: task.progress }), names.length > 0 && fill(l.after, { names: names.join(", ") })].filter(Boolean).join(", ");
              const act = (name: string) => {
                const part: Part = name === "earlier" || name === "later" ? "move" : "end";
                const by = name === "earlier" || name === "shorter" ? -1 : 1;
                change(task.id, part, by);
                AccessibilityInfo.announceForAccessibility(nameOf(shift(task, part, by)));
              };
              return (
                <GestureDetector key={task.id} gesture={hold(task, "move")}>
                  <View collapsable={false} style={{ position: "absolute", top: HEAD + (top.get(task.id) ?? 0) + 8, left, height: ROW - 16, width: task.milestone ? 28 : right - left, zIndex: active ? 1 : 0 }}>
                    <Pressable
                      flex
                      row
                      align="center"
                      hitSlop={{ top: 8, bottom: 8 }}
                      radius="sm"
                      bg={task.milestone ? undefined : bg}
                      justify={task.milestone ? "center" : undefined}
                      inert={!onTaskSelect}
                      aria-label={label}
                      accessibilityActions={readOnly ? undefined : (task.milestone ? (["earlier", "later"] as const) : (["earlier", "later", "shorter", "longer"] as const)).map((name) => ({ name, label: l[name] }))}
                      onAccessibilityAction={(event) => act(event.nativeEvent.actionName)}
                      onPress={() => onTaskSelect?.(task)}
                      style={[{ overflow: "hidden" }, active && { borderWidth: 1.5, borderColor: colors[solid as "link"] }]}
                    >
                      {task.milestone ? (
                        <Box size={16} radius="sm" bg={solid} style={{ transform: [{ rotate: "45deg" }], borderRadius: 3 }} />
                      ) : (
                        <>
                          <View style={{ position: "absolute", left: 0, bottom: 0, height: 3, width: `${task.progress ?? 0}%`, backgroundColor: colors[solid as "link"] }} />
                          {(right - left) / 7.5 > task.name.length + 2 && (
                            <Text variant="caption" weight="medium" color={fg} truncate style={{ paddingHorizontal: 8 }}>
                              {task.name}
                            </Text>
                          )}
                        </>
                      )}
                    </Pressable>
                    {!readOnly && !task.milestone && (
                      <GestureDetector gesture={hold(task, "end")}>
                        <View aria-hidden collapsable={false} style={{ position: "absolute", top: -8, bottom: -8, right: -10, width: 24 }} />
                      </GestureDetector>
                    )}
                  </View>
                </GestureDetector>
              );
            })}
          </View>
        </ScrollView>
      </Box>
    </Box>
  );
}
