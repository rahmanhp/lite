"use client";

import { useLayoutEffect, useRef, useState, type ComponentProps, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import { addDays, dayKey, daysBetween, parseLocal, startOfWeek, THIN_SPACES, toneSoft, toneSolid, type DataTone } from "./data-utils";
import { fill, useControlled } from "./input-utils";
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
  help: "Arrow keys move the task by a day. With Shift, they change its end.",
  moved: "{name}, {start} to {end}",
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
  after?: string[];
  /** Tasks with the same group sit under one heading. */
  group?: string;
  /** One day that matters, drawn as a diamond. */
  milestone?: boolean;
};

export type GanttProps = Omit<ComponentProps<"section">, "children" | "onChange"> & {
  tasks?: GanttTask[];
  defaultTasks?: GanttTask[];
  /** Lets people move tasks and change their end, with the mouse or the keys. */
  onTasksChange?: (tasks: GanttTask[]) => void;
  zoom?: GanttZoom;
  defaultZoom?: GanttZoom;
  onZoomChange?: (zoom: GanttZoom) => void;
  onTaskSelect?: (task: GanttTask) => void;
  /** Today, as "2026-12-25". Pass it when the page is rendered on a server. */
  today?: string;
  /** Tasks can't be moved. */
  readOnly?: boolean;
  locale?: string;
  labels?: Partial<typeof LABELS>;
};

const DAY = { day: 40, week: 16, month: 5 };
const ROW = 44;

/**
 * Tasks as bars on a line of days, with what waits for what. Drag a bar to move it, drag its end to make it longer, or do
 * both with the arrow keys.
 */
export function Gantt({
  tasks: tasksProp,
  defaultTasks = [],
  onTasksChange,
  zoom: zoomProp,
  defaultZoom = "week",
  onZoomChange,
  onTaskSelect,
  today: todayProp,
  readOnly = false,
  locale = "en-US",
  labels,
  className,
  ...props
}: GanttProps) {
  const l = { ...LABELS, ...labels };
  const [tasks, setTasks] = useControlled(tasksProp, defaultTasks, onTasksChange);
  const [zoom, setZoom] = useControlled(zoomProp, defaultZoom, onZoomChange);
  const [now] = useState(() => parseLocal(todayProp ?? dayKey(new Date())));
  const [said, setSaid] = useState("");
  /** The bar under the pointer and how many days it has moved. */
  const [drag, setDrag] = useState<{ id: string; part: "move" | "end"; x: number; days: number } | null>(null);
  const moved = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const width = DAY[zoom];

  const write = (options: Intl.DateTimeFormatOptions) => (date: Date) => new Intl.DateTimeFormat(locale, options).format(date).replace(THIN_SPACES, " ");
  const short = write({ day: "numeric", month: "short" });
  const monthName = write({ month: "long", year: "numeric" });
  const monthShort = write({ month: "short" });

  const shift = (task: GanttTask, part: "move" | "end", days: number): GanttTask => {
    const [start, end] = [parseLocal(task.start), parseLocal(task.end)];
    if (part === "move" || task.milestone) return { ...task, start: dayKey(addDays(start, days)), end: dayKey(addDays(end, days)) };
    return { ...task, end: dayKey(addDays(end, Math.max(days, daysBetween(end, start)))) };
  };
  const live = drag ? tasks.map((task) => (task.id === drag.id ? shift(task, drag.part, drag.days) : task)) : tasks;
  const change = (id: string, part: "move" | "end", days: number) => {
    const next = tasks.map((task) => (task.id === id ? shift(task, part, days) : task));
    setTasks(next);
    const task = next.find((item) => item.id === id);
    if (task) setSaid(fill(l.moved, { name: task.name, start: short(parseLocal(task.start)), end: short(parseLocal(task.end)) }));
  };

  // The days in view: whole weeks around the tasks. They follow the saved tasks, so nothing jumps during a drag.
  const firsts = tasks.map((task) => parseLocal(task.start).getTime());
  const lasts = tasks.map((task) => parseLocal(task.end).getTime());
  const from = startOfWeek(addDays(firsts.length ? new Date(Math.min(...firsts)) : now, -3), 1);
  const to = addDays(startOfWeek(addDays(lasts.length ? new Date(Math.max(...lasts)) : now, 10), 1), 6);
  const total = daysBetween(from, to) + 1;
  const x = (date: Date) => daysBetween(from, date) * width;
  const days = Array.from({ length: total }, (_, i) => addDays(from, i));
  const months = days.filter((day, i) => i === 0 || day.getDate() === 1);
  const ticks = zoom === "day" ? days : zoom === "week" ? days.filter((day) => day.getDay() === 1) : days.filter((day) => day.getDate() === 1);

  // Rows: a heading before each group, then its tasks.
  const rows: ({ heading: string } | { task: GanttTask })[] = [];
  live.forEach((task, i) => {
    if (task.group && task.group !== live[i - 1]?.group) rows.push({ heading: task.group });
    rows.push({ task });
  });
  const top = new Map(rows.map((row, i) => ["task" in row ? row.task.id : `heading-${row.heading}`, i * ROW]));
  const span = (task: GanttTask) => {
    const left = x(parseLocal(task.start));
    return { left, right: x(parseLocal(task.end)) + width };
  };

  useLayoutEffect(() => {
    const el = box.current;
    if (el) el.scrollLeft = Math.max(0, x(now) - 80);
    // Only when the scale changes: scrolling belongs to the reader.
  }, [zoom]); // eslint-disable-line react-hooks/exhaustive-deps

  const hold = (task: GanttTask, part: "move" | "end") =>
    readOnly
      ? {}
      : {
          onPointerDown: (event: PointerEvent<HTMLElement>) => {
            if (event.button !== 0) return;
            event.stopPropagation();
            moved.current = false;
            event.currentTarget.setPointerCapture(event.pointerId);
            setDrag({ id: task.id, part, x: event.clientX, days: 0 });
          },
          onPointerMove: (event: PointerEvent<HTMLElement>) => {
            if (!drag || drag.id !== task.id) return;
            const next = Math.round((event.clientX - drag.x) / width);
            if (next !== 0) moved.current = true;
            if (next !== drag.days) setDrag({ ...drag, days: next });
          },
          onPointerUp: () => {
            if (drag?.days) change(drag.id, drag.part, drag.days);
            setDrag(null);
          },
          onPointerCancel: () => setDrag(null),
        };
  const onKeyDown = (task: GanttTask) => (event: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!by || readOnly) return;
    event.preventDefault();
    change(task.id, event.shiftKey ? "end" : "move", by);
  };

  return (
    <section data-slot="gantt" aria-label={l.chart} className={cn("@container w-full overflow-hidden rounded-lg border border-line bg-bg text-left", className)} {...props}>
      <div className="flex items-center justify-between gap-3 border-b border-line p-3">
        <h3 className="pl-1 text-small font-semibold text-fg">{l.chart}</h3>
        <ToggleGroup type="single" size="sm" aria-label={l.zoom} value={zoom} onValueChange={(next) => next && setZoom(next as GanttZoom)}>
          {(["day", "week", "month"] as const).map((item) => (
            <ToggleGroupItem key={item} value={item}>
              {l[item]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <div ref={box} role="region" aria-label={l.chart} tabIndex={0} className="overflow-x-auto overscroll-x-contain -outline-offset-2">
        <div className="flex w-max min-w-full">
          <ul role="list" aria-label={l.tasks} className="sticky left-0 z-30 w-28 shrink-0 border-r border-line bg-bg @min-[40rem]:w-52">
            <li aria-hidden="true" className="h-14 border-b border-line" />
            {rows.map((row) =>
              "heading" in row ? (
                <li key={`heading-${row.heading}`} style={{ height: ROW }} className="flex items-end px-3 pb-2 text-caption font-semibold text-fg-muted">
                  <span className="truncate">{row.heading}</span>
                </li>
              ) : (
                <li key={row.task.id} style={{ height: ROW }} className="flex items-center gap-2 px-3 text-small text-fg">
                  <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", toneSolid[row.task.tone ?? "blue"])} />
                  <span className="truncate" title={row.task.name}>
                    {row.task.name}
                  </span>
                </li>
              ),
            )}
          </ul>
          <div className="relative shrink-0" style={{ width: total * width, height: 56 + rows.length * ROW }}>
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-14 border-b border-line text-caption text-fg-muted">
              {zoom !== "month" &&
                months.map((day, i) => {
                  const next = months[i + 1];
                  const room = (next ? x(next) : total * width) - x(day);
                  return room > 24 ? (
                    <span key={dayKey(day)} className="absolute top-2 truncate px-1.5 font-medium text-fg" style={{ left: x(day), width: room }}>
                      {room > 110 ? monthName(day) : monthShort(day)}
                    </span>
                  ) : null;
                })}
              {/* The Today label takes the place of the dates under it. */}
              {ticks.filter((day) => Math.abs(x(day) + (zoom === "day" ? 0 : 12) - x(now)) > 32).map((day) => (
                <span key={dayKey(day)} className={cn("absolute bottom-1.5 tabular-nums", zoom === "day" ? "text-center" : "px-1.5")} style={{ left: x(day), width: zoom === "day" ? width : undefined }}>
                  {zoom === "month" ? monthShort(day) : day.getDate()}
                </span>
              ))}
            </div>
            <div aria-hidden="true" className="absolute inset-x-0 top-14 bottom-0">
              {zoom !== "month" &&
                days.filter((day) => day.getDay() === 6).map((day) => <span key={dayKey(day)} className="absolute inset-y-0 bg-surface" style={{ left: x(day), width: width * 2 }} />)}
              {ticks.map((day) => (
                <span key={dayKey(day)} className="absolute inset-y-0 w-px bg-line" style={{ left: x(day) }} />
              ))}
            </div>
            {daysBetween(from, now) >= 0 && daysBetween(now, to) >= 0 && (
              <div aria-hidden="true" className="absolute top-9 bottom-0 z-10 w-0.5 -translate-x-1/2 bg-danger" style={{ left: x(now) + width / 2 }}>
                <span className="absolute top-0 left-1/2 -translate-x-1/2 rounded-sm bg-danger-solid px-1.5 py-0.5 text-caption-sm font-medium whitespace-nowrap text-primary-fg">{l.today}</span>
              </div>
            )}
            <svg aria-hidden="true" className="absolute top-14 left-0 size-full overflow-visible" fill="none">
              {live.flatMap((task) =>
                (task.after ?? []).map((id) => {
                  const before = live.find((item) => item.id === id);
                  if (!before) return null;
                  const x1 = span(before).right;
                  const y1 = (top.get(id) ?? 0) + ROW / 2;
                  const x2 = span(task).left;
                  const y2 = (top.get(task.id) ?? 0) + ROW / 2;
                  // Straight down where there is room between the two, around the end of the first where there is not.
                  const middle = y1 + ((y2 > y1 ? 1 : -1) * ROW) / 2;
                  const path = x2 - x1 >= 16 ? `M${x1} ${y1}H${x1 + 8}V${y2}H${x2 - 3}` : `M${x1} ${y1}h8V${middle}H${x2 - 10}V${y2}H${x2 - 3}`;
                  return (
                    <g key={`${id}-${task.id}`} className="stroke-fg-muted">
                      <path d={path} strokeWidth="1.25" strokeLinejoin="round" />
                      <path d={`M${x2 - 6} ${y2 - 3}l4 3l-4 3`} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  );
                }),
              )}
            </svg>
            <ul role="list" className="absolute inset-x-0 top-14">
              {live.map((task) => {
                const { left, right } = span(task);
                const tone = task.tone ?? "blue";
                const active = drag?.id === task.id;
                const names = (task.after ?? []).flatMap((id) => live.find((item) => item.id === id)?.name ?? []);
                const name = [
                  fill(l.bar, { name: task.name, start: short(parseLocal(task.start)), end: short(parseLocal(task.end)) }),
                  task.progress !== undefined && fill(l.progress, { percent: task.progress }),
                  names.length > 0 && fill(l.after, { names: names.join(", ") }),
                ]
                  .filter(Boolean)
                  .join(", ");
                const fits = (right - left) / 7.5 > task.name.length + 2;
                return (
                  <li key={task.id} className="absolute flex items-center" style={{ top: (top.get(task.id) ?? 0) + 8, left, height: ROW - 16 }}>
                    <button
                      type="button"
                      aria-label={name}
                      aria-description={readOnly ? undefined : l.help}
                      {...hold(task, "move")}
                      onKeyDown={onKeyDown(task)}
                      onClick={() => !moved.current && onTaskSelect?.(task)}
                      style={{ width: task.milestone ? 28 : right - left }}
                      className={cn(
                        "relative flex h-7 items-center text-caption font-medium select-none",
                        readOnly ? (onTaskSelect ? "cursor-pointer" : "cursor-default") : "cursor-grab touch-pan-y",
                        active && "cursor-grabbing",
                        task.milestone ? "justify-center" : cn("overflow-hidden rounded-sm", toneSoft[tone], active && "shadow-md"),
                      )}
                    >
                      {task.milestone ? (
                        <span aria-hidden="true" className={cn("size-4 rotate-45 rounded-sm", toneSolid[tone])} />
                      ) : (
                        <>
                          <span aria-hidden="true" className={cn("absolute inset-y-0 left-0 opacity-25", toneSolid[tone])} style={{ width: `${task.progress ?? 0}%` }} />
                          {fits && <span className="relative truncate px-2">{task.name}</span>}
                        </>
                      )}
                    </button>
                    {!readOnly && !task.milestone && (
                      <span aria-hidden="true" {...hold(task, "end")} className="absolute top-0 flex h-7 w-3 cursor-ew-resize touch-none items-center justify-center" style={{ left: right - left - 8 }}>
                        <span className={cn("h-3 w-0.5 rounded-full", toneSolid[tone])} />
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
      <span role="status" className="sr-only">
        {said}
      </span>
    </section>
  );
}
