<script setup lang="ts">
import { computed, type HTMLAttributes, ref, shallowRef, useTemplateRef, watch } from "vue";
import { cn } from "@/lib/cn";
import { addDays, dayKey, daysBetween, parseLocal, startOfWeek, THIN_SPACES, toneSoft, toneSolid } from "../data-utils";
import { fill, useControlled } from "../input-utils";
import { ToggleGroup, ToggleGroupItem } from "../toggle-group";
import { DAY, type GanttTask, type GanttZoom, LABELS, ROW } from "./gantt";

/**
 * Tasks as bars on a line of days, with what waits for what. Drag a bar to move it, drag its end to make it longer, or do
 * both with the arrow keys.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  tasks?: GanttTask[];
  defaultTasks?: GanttTask[];
  zoom?: GanttZoom;
  defaultZoom?: GanttZoom;
  onTaskSelect?: (task: GanttTask) => void;
  /** Today, as "2026-12-25". Pass it when the page is rendered on a server. */
  today?: string;
  /** Tasks can't be moved. */
  readOnly?: boolean;
  locale?: string;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  tasks: tasksProp,
  defaultTasks = [],
  zoom: zoomProp,
  defaultZoom = "week",
  onTaskSelect,
  today: todayProp,
  readOnly = false,
  locale = "en-US",
  labels,
} = defineProps<Props>();
const emit = defineEmits<{
  /** Lets people move tasks and change their end, with the mouse or the keys. */
  "update:tasks": [tasks: GanttTask[]];
  "update:zoom": [zoom: GanttZoom];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const tasks = useControlled(
  () => tasksProp,
  defaultTasks,
  (next) => emit("update:tasks", next),
);
const zoom = useControlled(
  () => zoomProp,
  defaultZoom,
  (next) => emit("update:zoom", next),
);
const now = shallowRef(parseLocal(todayProp ?? dayKey(new Date())));
const said = ref("");
/** The bar under the pointer and how many days it has moved. */
const drag = shallowRef<{ id: string; part: "move" | "end"; x: number; days: number } | null>(null);
let moved = false;
const box = useTemplateRef<HTMLDivElement>("box");
const width = computed(() => DAY[zoom.value]);

const write = (options: Intl.DateTimeFormatOptions) => (date: Date) =>
  new Intl.DateTimeFormat(locale, options).format(date).replace(THIN_SPACES, " ");
const short = computed(() => write({ day: "numeric", month: "short" }));
const monthName = computed(() => write({ month: "long", year: "numeric" }));
const monthShort = computed(() => write({ month: "short" }));

const shift = (task: GanttTask, part: "move" | "end", days: number): GanttTask => {
  const [start, end] = [parseLocal(task.start), parseLocal(task.end)];
  if (part === "move" || task.milestone) return { ...task, start: dayKey(addDays(start, days)), end: dayKey(addDays(end, days)) };
  return { ...task, end: dayKey(addDays(end, Math.max(days, daysBetween(end, start)))) };
};
const live = computed(() => {
  const held = drag.value;
  return held ? tasks.value.map((task) => (task.id === held.id ? shift(task, held.part, held.days) : task)) : tasks.value;
});
const change = (id: string, part: "move" | "end", days: number) => {
  const next = tasks.value.map((task) => (task.id === id ? shift(task, part, days) : task));
  tasks.value = next;
  const task = next.find((item) => item.id === id);
  if (task)
    said.value = fill(l.value.moved, {
      name: task.name,
      start: short.value(parseLocal(task.start)),
      end: short.value(parseLocal(task.end)),
    });
};

// The days in view: whole weeks around the tasks. They follow the saved tasks, so nothing jumps during a drag.
const firsts = computed(() => tasks.value.map((task) => parseLocal(task.start).getTime()));
const lasts = computed(() => tasks.value.map((task) => parseLocal(task.end).getTime()));
const from = computed(() => startOfWeek(addDays(firsts.value.length ? new Date(Math.min(...firsts.value)) : now.value, -3), 1));
const to = computed(() => addDays(startOfWeek(addDays(lasts.value.length ? new Date(Math.max(...lasts.value)) : now.value, 10), 1), 6));
const total = computed(() => daysBetween(from.value, to.value) + 1);
const x = (date: Date) => daysBetween(from.value, date) * width.value;
const days = computed(() => Array.from({ length: total.value }, (_, i) => addDays(from.value, i)));
const months = computed(() => days.value.filter((day, i) => i === 0 || day.getDate() === 1));
const ticks = computed(() =>
  zoom.value === "day"
    ? days.value
    : zoom.value === "week"
      ? days.value.filter((day) => day.getDay() === 1)
      : days.value.filter((day) => day.getDate() === 1),
);

// Rows: a heading before each group, then its tasks.
const rows = computed(() =>
  live.value.flatMap((task, i): ({ heading: string } | { task: GanttTask })[] =>
    task.group && task.group !== live.value[i - 1]?.group ? [{ heading: task.group }, { task }] : [{ task }],
  ),
);
const top = computed(() => new Map(rows.value.map((row, i) => ["task" in row ? row.task.id : `heading-${row.heading}`, i * ROW])));
const span = (task: GanttTask) => {
  const left = x(parseLocal(task.start));
  return { left, right: x(parseLocal(task.end)) + width.value };
};

/** The arrows from a task to the ones that wait for it. */
const lines = computed(() =>
  live.value.flatMap((task) =>
    (task.after ?? []).flatMap((id) => {
      const before = live.value.find((item) => item.id === id);
      if (!before) return [];
      const [x1, x2] = [span(before).right, span(task).left];
      const [y1, y2] = [(top.value.get(id) ?? 0) + ROW / 2, (top.value.get(task.id) ?? 0) + ROW / 2];
      const path =
        x2 - x1 >= 16
          ? `M${x1} ${y1}H${x1 + 8}V${y2}H${x2 - 3}`
          : `M${x1} ${y1}h8V${y1 + ((y2 > y1 ? 1 : -1) * ROW) / 2}H${x2 - 10}V${y2}H${x2 - 3}`;
      return [{ id: `${id}-${task.id}`, path, head: `M${x2 - 6} ${y2 - 3}l4 3l-4 3` }];
    }),
  ),
);

watch(
  zoom,
  () => {
    const el = box.value;
    if (el) el.scrollLeft = Math.max(0, x(now.value) - 80);
    // Only when the scale changes: scrolling belongs to the reader.
  },
  { flush: "post" },
);

const hold = (task: GanttTask, part: "move" | "end") =>
  readOnly
    ? {}
    : {
        onPointerdown: (event: PointerEvent) => {
          if (event.button !== 0) return;
          event.stopPropagation();
          moved = false;
          (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
          drag.value = { id: task.id, part, x: event.clientX, days: 0 };
        },
        onPointermove: (event: PointerEvent) => {
          if (!drag.value || drag.value.id !== task.id) return;
          const next = Math.round((event.clientX - drag.value.x) / width.value);
          if (next !== 0) moved = true;
          if (next !== drag.value.days) drag.value = { ...drag.value, days: next };
        },
        onPointerup: () => {
          if (drag.value?.days) change(drag.value.id, drag.value.part, drag.value.days);
          drag.value = null;
        },
        onPointercancel: () => (drag.value = null),
      };
const onKeyDown = (event: KeyboardEvent, task: GanttTask) => {
  const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!by || readOnly) return;
  event.preventDefault();
  change(task.id, event.shiftKey ? "end" : "move", by);
};
</script>

<template>
  <section
    data-slot="gantt"
    :aria-label="l.chart"
    :class="cn('@container w-full overflow-hidden rounded-lg border border-line bg-bg text-left', className)"
  >
    <div class="flex items-center justify-between gap-3 border-b border-line p-3">
      <h3 class="pl-1 text-small font-semibold text-fg">{{ l.chart }}</h3>
      <ToggleGroup
        type="single"
        size="sm"
        :aria-label="l.zoom"
        :model-value="zoom"
        @update:model-value="$event && (zoom = $event as GanttZoom)"
      >
        <ToggleGroupItem v-for="item in ['day', 'week', 'month'] as const" :key="item" :value="item">{{ l[item] }}</ToggleGroupItem>
      </ToggleGroup>
    </div>
    <div ref="box" role="region" :aria-label="l.chart" :tabindex="0" class="overflow-x-auto overscroll-x-contain -outline-offset-2">
      <div class="flex w-max min-w-full">
        <ul role="list" :aria-label="l.tasks" class="sticky left-0 z-30 w-28 shrink-0 border-r border-line bg-bg @min-[40rem]:w-52">
          <li aria-hidden="true" class="h-14 border-b border-line"></li>
          <template v-for="row in rows" :key="'heading' in row ? `heading-${row.heading}` : row.task.id">
            <li
              v-if="'heading' in row"
              :style="{ height: `${ROW}px` }"
              class="flex items-end px-3 pb-2 text-caption font-semibold text-fg-muted"
            >
              <span class="truncate">{{ row.heading }}</span>
            </li>
            <li v-else :style="{ height: `${ROW}px` }" class="flex items-center gap-2 px-3 text-small text-fg">
              <span aria-hidden="true" :class="cn('size-2 shrink-0 rounded-full', toneSolid[row.task.tone ?? 'blue'])"></span>
              <span class="truncate" :title="row.task.name">{{ row.task.name }}</span>
            </li>
          </template>
        </ul>
        <div class="relative shrink-0" :style="{ width: `${total * width}px`, height: `${56 + rows.length * ROW}px` }">
          <div aria-hidden="true" class="absolute inset-x-0 top-0 h-14 border-b border-line text-caption text-fg-muted">
            <template v-if="zoom !== 'month'">
              <template v-for="(day, i) in months" :key="dayKey(day)">
                <span
                  v-if="(months[i + 1] ? x(months[i + 1]!) : total * width) - x(day) > 24"
                  class="absolute top-2 truncate px-1.5 font-medium text-fg"
                  :style="{ left: `${x(day)}px`, width: `${(months[i + 1] ? x(months[i + 1]!) : total * width) - x(day)}px` }"
                >
                  {{ (months[i + 1] ? x(months[i + 1]!) : total * width) - x(day) > 110 ? monthName(day) : monthShort(day) }}
                </span>
              </template>
            </template>
            <!-- The Today label takes the place of the dates under it. -->
            <span
              v-for="day in ticks.filter((day) => Math.abs(x(day) + (zoom === 'day' ? 0 : 12) - x(now)) > 32)"
              :key="dayKey(day)"
              :class="cn('absolute bottom-1.5 tabular-nums', zoom === 'day' ? 'text-center' : 'px-1.5')"
              :style="{ left: `${x(day)}px`, width: zoom === 'day' ? `${width}px` : undefined }"
            >
              {{ zoom === "month" ? monthShort(day) : day.getDate() }}
            </span>
          </div>
          <div aria-hidden="true" class="absolute inset-x-0 top-14 bottom-0">
            <template v-if="zoom !== 'month'">
              <span
                v-for="day in days.filter((day) => day.getDay() === 6)"
                :key="dayKey(day)"
                class="absolute inset-y-0 bg-surface"
                :style="{ left: `${x(day)}px`, width: `${width * 2}px` }"
              ></span>
            </template>
            <span v-for="day in ticks" :key="dayKey(day)" class="absolute inset-y-0 w-px bg-line" :style="{ left: `${x(day)}px` }"></span>
          </div>
          <div
            v-if="daysBetween(from, now) >= 0 && daysBetween(now, to) >= 0"
            aria-hidden="true"
            class="absolute top-9 bottom-0 z-10 w-0.5 -translate-x-1/2 bg-danger"
            :style="{ left: `${x(now) + width / 2}px` }"
          >
            <span
              class="absolute top-0 left-1/2 -translate-x-1/2 rounded-sm bg-danger-solid px-1.5 py-0.5 text-caption-sm font-medium whitespace-nowrap text-primary-fg"
            >
              {{ l.today }}
            </span>
          </div>
          <svg aria-hidden="true" class="absolute top-14 left-0 size-full overflow-visible" fill="none">
            <g v-for="line in lines" :key="line.id" class="stroke-fg-muted">
              <path :d="line.path" stroke-width="1.25" stroke-linejoin="round"></path>
              <path :d="line.head" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"></path>
            </g>
          </svg>
          <ul role="list" class="absolute inset-x-0 top-14">
            <li
              v-for="task in live"
              :key="task.id"
              class="absolute flex items-center"
              :style="{ top: `${(top.get(task.id) ?? 0) + 8}px`, left: `${span(task).left}px`, height: `${ROW - 16}px` }"
            >
              <button
                type="button"
                :aria-label="
                  [
                    fill(l.bar, { name: task.name, start: short(parseLocal(task.start)), end: short(parseLocal(task.end)) }),
                    task.progress !== undefined && fill(l.progress, { percent: task.progress }),
                    (task.after ?? []).flatMap((id) => live.find((item) => item.id === id)?.name ?? []).length > 0 &&
                      fill(l.after, {
                        names: (task.after ?? []).flatMap((id) => live.find((item) => item.id === id)?.name ?? []).join(', '),
                      }),
                  ]
                    .filter(Boolean)
                    .join(', ')
                "
                :aria-description="readOnly ? undefined : l.help"
                v-bind="hold(task, 'move')"
                @keydown="onKeyDown($event, task)"
                @click="!moved && onTaskSelect?.(task)"
                :style="{ width: `${task.milestone ? 28 : span(task).right - span(task).left}px` }"
                :class="
                  cn(
                    'relative flex h-7 items-center text-caption font-medium select-none',
                    readOnly ? (onTaskSelect ? 'cursor-pointer' : 'cursor-default') : 'cursor-grab touch-pan-y',
                    drag?.id === task.id && 'cursor-grabbing',
                    task.milestone
                      ? 'justify-center'
                      : cn('overflow-hidden rounded-sm', toneSoft[task.tone ?? 'blue'], drag?.id === task.id && 'shadow-md'),
                  )
                "
              >
                <span
                  v-if="task.milestone"
                  aria-hidden="true"
                  :class="cn('size-4 rotate-45 rounded-sm', toneSolid[task.tone ?? 'blue'])"
                ></span>
                <template v-else>
                  <span
                    aria-hidden="true"
                    :class="cn('absolute inset-y-0 left-0 opacity-25', toneSolid[task.tone ?? 'blue'])"
                    :style="{ width: `${task.progress ?? 0}%` }"
                  ></span>
                  <span v-if="(span(task).right - span(task).left) / 7.5 > task.name.length + 2" class="relative truncate px-2">
                    {{ task.name }}
                  </span>
                </template>
              </button>
              <span
                v-if="!readOnly && !task.milestone"
                aria-hidden="true"
                v-bind="hold(task, 'end')"
                class="absolute top-0 flex h-7 w-3 cursor-ew-resize touch-none items-center justify-center"
                :style="{ left: `${span(task).right - span(task).left - 8}px` }"
              >
                <span :class="cn('h-3 w-0.5 rounded-full', toneSolid[task.tone ?? 'blue'])"></span>
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
    <span role="status" class="sr-only">{{ said }}</span>
  </section>
</template>
