<script lang="ts">
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { addDays, dayKey, daysBetween, parseLocal, startOfWeek, THIN_SPACES, toneSoft, toneSolid } from "../data-utils";
  import { fill } from "../input-utils";
  import { ToggleGroup, ToggleGroupItem } from "../toggle-group";
  import { DAY, type GanttProps, type GanttTask, type GanttZoom, LABELS, ROW } from "./gantt";

  /**
   * Tasks as bars on a line of days, with what waits for what. Drag a bar to move it, drag its end to make it longer, or do
   * both with the arrow keys.
   */
  let {
    ref = $bindable(null),
    defaultTasks = [],
    onTasksChange,
    defaultZoom = "week",
    onZoomChange,
    onTaskSelect,
    today: todayProp,
    readOnly = false,
    locale = "en-US",
    labels,
    class: className,
    tasks = $bindable(defaultTasks),
    zoom = $bindable(defaultZoom),
    ...rest
  }: WithRef<GanttProps, "section"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const setTasks = (next: GanttTask[]) => {
    tasks = next;
    onTasksChange?.(next);
  };
  const setZoom = (next: GanttZoom) => {
    zoom = next;
    onZoomChange?.(next);
  };
  let now = $state.raw(untrack(() => parseLocal(todayProp ?? dayKey(new Date()))));
  let said = $state("");
  /** The bar under the pointer and how many days it has moved. */
  let drag = $state.raw<{ id: string; part: "move" | "end"; x: number; days: number } | null>(null);
  let moved = false;
  let box = $state<HTMLDivElement | null>(null);
  const width = $derived(DAY[zoom]);
  const write = (options: Intl.DateTimeFormatOptions) => (date: Date) =>
    new Intl.DateTimeFormat(locale, options).format(date).replace(THIN_SPACES, " ");
  const short = $derived(write({ day: "numeric", month: "short" }));
  const monthName = $derived(write({ month: "long", year: "numeric" }));
  const monthShort = $derived(write({ month: "short" }));
  const shift = (task: GanttTask, part: "move" | "end", days: number): GanttTask => {
    const [start, end] = [parseLocal(task.start), parseLocal(task.end)];
    if (part === "move" || task.milestone) return { ...task, start: dayKey(addDays(start, days)), end: dayKey(addDays(end, days)) };
    return { ...task, end: dayKey(addDays(end, Math.max(days, daysBetween(end, start)))) };
  };
  const live = $derived.by(() => {
    const now = drag;
    return now ? tasks.map((task) => (task.id === now.id ? shift(task, now.part, now.days) : task)) : tasks;
  });
  const change = (id: string, part: "move" | "end", days: number) => {
    const next = tasks.map((task) => (task.id === id ? shift(task, part, days) : task));
    setTasks(next);
    const task = next.find((item) => item.id === id);
    if (task) said = fill(l.moved, { name: task.name, start: short(parseLocal(task.start)), end: short(parseLocal(task.end)) });
  };
  // The days in view: whole weeks around the tasks. They follow the saved tasks, so nothing jumps during a drag.
  const firsts = $derived(tasks.map((task) => parseLocal(task.start).getTime()));
  const lasts = $derived(tasks.map((task) => parseLocal(task.end).getTime()));
  const from = $derived(startOfWeek(addDays(firsts.length ? new Date(Math.min(...firsts)) : now, -3), 1));
  const to = $derived(addDays(startOfWeek(addDays(lasts.length ? new Date(Math.max(...lasts)) : now, 10), 1), 6));
  const total = $derived(daysBetween(from, to) + 1);
  const x = (date: Date) => daysBetween(from, date) * width;
  const days = $derived(Array.from({ length: total }, (_, i) => addDays(from, i)));
  const months = $derived(days.filter((day, i) => i === 0 || day.getDate() === 1));
  const ticks = $derived(
    zoom === "day" ? days : zoom === "week" ? days.filter((day) => day.getDay() === 1) : days.filter((day) => day.getDate() === 1),
  );
  const rows = $derived.by(() => {
    // Rows: a heading before each group, then its tasks.
    const rows: ({ heading: string } | { task: GanttTask })[] = [];
    live.forEach((task, i) => {
      if (task.group && task.group !== live[i - 1]?.group) rows.push({ heading: task.group });
      rows.push({ task });
    });
    return rows;
  });
  const top = $derived(new Map(rows.map((row, i) => ["task" in row ? row.task.id : `heading-${row.heading}`, i * ROW])));
  const span = (task: GanttTask) => {
    const left = x(parseLocal(task.start));
    return { left, right: x(parseLocal(task.end)) + width };
  };
  $effect(() => {
    void [zoom];
    return untrack(() => {
      const el = box;
      if (el) el.scrollLeft = Math.max(0, x(now) - 80);
      // Only when the scale changes: scrolling belongs to the reader.
    });
  });
  const hold = (task: GanttTask, part: "move" | "end") =>
    readOnly
      ? {}
      : {
          onpointerdown: (event: PointerEvent & { currentTarget: HTMLElement }) => {
            if (event.button !== 0) return;
            event.stopPropagation();
            moved = false;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag = { id: task.id, part, x: event.clientX, days: 0 };
          },
          onpointermove: (event: PointerEvent & { currentTarget: HTMLElement }) => {
            if (!drag || drag.id !== task.id) return;
            const next = Math.round((event.clientX - drag.x) / width);
            if (next !== 0) moved = true;
            if (next !== drag.days) drag = { ...drag, days: next };
          },
          onpointerup: () => {
            const last = drag;
            drag = null;
            if (last?.days) change(last.id, last.part, last.days);
          },
          onpointercancel: () => (drag = null),
        };
  const onKeyDown = (task: GanttTask) => (event: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!by || readOnly) return;
    event.preventDefault();
    change(task.id, event.shiftKey ? "end" : "move", by);
  };
</script>

<section
  bind:this={ref}
  data-slot="gantt"
  aria-label={l.chart}
  class={cn("@container w-full overflow-hidden rounded-lg border border-line bg-bg text-left", className)}
  {...rest}
>
  <div class="flex items-center justify-between gap-3 border-b border-line p-3">
    <h3 class="pl-1 text-small font-semibold text-fg">{l.chart}</h3>
    <ToggleGroup type="single" size="sm" aria-label={l.zoom} value={zoom} onValueChange={(next) => next && setZoom(next as GanttZoom)}>
      {#each ["day", "week", "month"] as const as item (item)}
        <ToggleGroupItem value={item}>
          {l[item]}
        </ToggleGroupItem>
      {/each}
    </ToggleGroup>
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div bind:this={box} role="region" aria-label={l.chart} tabindex={0} class="overflow-x-auto overscroll-x-contain -outline-offset-2">
    <div class="flex w-max min-w-full">
      <ul role="list" aria-label={l.tasks} class="sticky left-0 z-30 w-28 shrink-0 border-r border-line bg-bg @min-[40rem]:w-52">
        <li aria-hidden="true" class="h-14 border-b border-line"></li>
        {#each rows as row ("task" in row ? row.task.id : `heading-${row.heading}`)}
          {#if "heading" in row}
            <li style:height={`${ROW}px`} class="flex items-end px-3 pb-2 text-caption font-semibold text-fg-muted">
              <span class="truncate">{row.heading}</span>
            </li>
          {:else}
            <li style:height={`${ROW}px`} class="flex items-center gap-2 px-3 text-small text-fg">
              <span aria-hidden="true" class={cn("size-2 shrink-0 rounded-full", toneSolid[row.task.tone ?? "blue"])}></span>
              <span class="truncate" title={row.task.name}>{row.task.name}</span>
            </li>
          {/if}
        {/each}
      </ul>
      <div class="relative shrink-0" style:width={`${total * width}px`} style:height={`${56 + rows.length * ROW}px`}>
        <div aria-hidden="true" class="absolute inset-x-0 top-0 h-14 border-b border-line text-caption text-fg-muted">
          {#if zoom !== "month"}
            {#each months as day, i (dayKey(day))}
              {@const next = months[i + 1]}
              {@const room = (next ? x(next) : total * width) - x(day)}
              {#if room > 24}
                <span class="absolute top-2 truncate px-1.5 font-medium text-fg" style:left={`${x(day)}px`} style:width={`${room}px`}>
                  {room > 110 ? monthName(day) : monthShort(day)}
                </span>
              {/if}
            {/each}
          {/if}<!-- The Today label takes the place of the dates under it. -->{#each ticks.filter((day) => Math.abs(x(day) + (zoom === "day" ? 0 : 12) - x(now)) > 32) as day (dayKey(day))}
            <span
              class={cn("absolute bottom-1.5 tabular-nums", zoom === "day" ? "text-center" : "px-1.5")}
              style:left={`${x(day)}px`}
              style:width={zoom === "day" ? `${width}px` : undefined}
            >
              {zoom === "month" ? monthShort(day) : day.getDate()}
            </span>
          {/each}
        </div>
        <div aria-hidden="true" class="absolute inset-x-0 top-14 bottom-0">
          {#if zoom !== "month"}
            {#each days.filter((day) => day.getDay() === 6) as day (dayKey(day))}
              <span class="absolute inset-y-0 bg-surface" style:left={`${x(day)}px`} style:width={`${width * 2}px`}></span>
            {/each}
          {/if}{#each ticks as day (dayKey(day))}
            <span class="absolute inset-y-0 w-px bg-line" style:left={`${x(day)}px`}></span>
          {/each}
        </div>
        {#if daysBetween(from, now) >= 0 && daysBetween(now, to) >= 0}
          <div
            aria-hidden="true"
            class="absolute top-9 bottom-0 z-10 w-0.5 -translate-x-1/2 bg-danger"
            style:left={`${x(now) + width / 2}px`}
          >
            <span
              class="absolute top-0 left-1/2 -translate-x-1/2 rounded-sm bg-danger-solid px-1.5 py-0.5 text-caption-sm font-medium whitespace-nowrap text-primary-fg"
            >
              {l.today}
            </span>
          </div>
        {/if}<svg aria-hidden="true" class="absolute top-14 left-0 size-full overflow-visible" fill="none">
          {#each live as task}
            {#each task.after ?? [] as id (`${id}-${task.id}`)}
              {@const before = live.find((item) => item.id === id)}
              {#if !!before}
                {@const x1 = span(before).right}
                {@const y1 = (top.get(id) ?? 0) + ROW / 2}
                {@const x2 = span(task).left}
                {@const y2 = (top.get(task.id) ?? 0) + ROW / 2}
                {@const middle = y1 + ((y2 > y1 ? 1 : -1) * ROW) / 2}
                {@const path =
                  x2 - x1 >= 16 ? `M${x1} ${y1}H${x1 + 8}V${y2}H${x2 - 3}` : `M${x1} ${y1}h8V${middle}H${x2 - 10}V${y2}H${x2 - 3}`}
                <g class="stroke-fg-muted">
                  <path d={path} stroke-width="1.25" stroke-linejoin="round"></path>
                  <path d={`M${x2 - 6} ${y2 - 3}l4 3l-4 3`} stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"></path>
                </g>
              {/if}
            {/each}
          {/each}
        </svg>
        <ul role="list" class="absolute inset-x-0 top-14">
          {#each live as task (task.id)}
            {@const { left, right } = span(task)}
            {@const tone = task.tone ?? "blue"}
            {@const active = drag?.id === task.id}
            {@const names = (task.after ?? []).flatMap((id) => live.find((item) => item.id === id)?.name ?? [])}
            {@const name = [
              fill(l.bar, { name: task.name, start: short(parseLocal(task.start)), end: short(parseLocal(task.end)) }),
              task.progress !== undefined && fill(l.progress, { percent: task.progress }),
              names.length > 0 && fill(l.after, { names: names.join(", ") }),
            ]
              .filter(Boolean)
              .join(", ")}
            {@const fits = (right - left) / 7.5 > task.name.length + 2}
            <li
              class="absolute flex items-center"
              style:top={`${(top.get(task.id) ?? 0) + 8}px`}
              style:left={`${left}px`}
              style:height={`${ROW - 16}px`}
            >
              <button
                type="button"
                aria-label={name}
                {...{ "aria-description": readOnly ? undefined : l.help, ...hold(task, "move") } as object}
                onkeydown={onKeyDown(task)}
                onclick={() => !moved && onTaskSelect?.(task)}
                style:width={`${task.milestone ? 28 : right - left}px`}
                class={cn(
                  "relative flex h-7 items-center text-caption font-medium select-none",
                  readOnly ? (onTaskSelect ? "cursor-pointer" : "cursor-default") : "cursor-grab touch-pan-y",
                  active && "cursor-grabbing",
                  task.milestone ? "justify-center" : cn("overflow-hidden rounded-sm", toneSoft[tone], active && "shadow-md"),
                )}
              >
                {#if task.milestone}
                  <span aria-hidden="true" class={cn("size-4 rotate-45 rounded-sm", toneSolid[tone])}></span>
                {:else}
                  <span
                    aria-hidden="true"
                    class={cn("absolute inset-y-0 left-0 opacity-25", toneSolid[tone])}
                    style:width={`${task.progress ?? 0}%`}
                  ></span>
                  {#if fits}
                    <span class="relative truncate px-2">{task.name}</span>
                  {/if}
                {/if}
              </button>
              {#if !readOnly && !task.milestone}
                <span
                  aria-hidden="true"
                  {...hold(task, "end") as object}
                  class="absolute top-0 flex h-7 w-3 cursor-ew-resize touch-none items-center justify-center"
                  style:left={`${right - left - 8}px`}
                >
                  <span class={cn("h-3 w-0.5 rounded-full", toneSolid[tone])}></span>
                </span>
              {/if}
            </li>
          {/each}
        </ul>
      </div>
    </div>
  </div>
  <span role="status" class="sr-only">{said}</span>
</section>
