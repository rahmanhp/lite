<script lang="ts">
  import { ChevronLeftStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { Button } from "../button";
  import { addDays, dayKey, parseLocal, startOfWeek, THIN_SPACES } from "../data-utils";
  import { IconButton } from "../icon-button";
  import { ToggleGroup, ToggleGroupItem } from "../toggle-group";
  import { byStart, type CalendarView, type EventCalendarProps, LABELS, monthDays, place, weekTitle } from "./event-calendar";
  import List from "./List.svelte";
  import Month from "./Month.svelte";
  import Week from "./Week.svelte";

  /** Events by month, by week with their hours, or as a list. Narrow places show the month as dots with the chosen day under it. */
  let {
    ref = $bindable(null),
    events,
    defaultDate,
    defaultView = "month",
    onViewChange,
    today: todayProp,
    onEventSelect,
    onDaySelect,
    weekStartsOn = 1,
    hours = [7, 20],
    locale = "en-US",
    hour12 = true,
    labels,
    class: className,
    view = $bindable(defaultView),
    ...rest
  }: WithRef<EventCalendarProps, "section"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const id = $props.id();
  let now = $state.raw(untrack(() => parseLocal(todayProp ?? dayKey(new Date()))));
  let date = $state.raw(untrack(() => (defaultDate ? parseLocal(defaultDate) : now)));
  const setView = (next: CalendarView) => {
    view = next;
    onViewChange?.(next);
  };
  const all = $derived(events.map(place).sort(byStart));
  const write = (options: Intl.DateTimeFormatOptions) => (day: Date) =>
    new Intl.DateTimeFormat(locale, options).format(day).replace(THIN_SPACES, " ");
  const time = $derived(write({ hour: "numeric", minute: "2-digit", hour12 }));
  const fullDay = $derived(write({ weekday: "long", day: "numeric", month: "long", year: "numeric" }));
  const weekday = $derived(write({ weekday: "short" }));
  const week = $derived(startOfWeek(date, weekStartsOn));
  const title = $derived(view === "week" ? weekTitle(week, locale) : write({ month: "long", year: "numeric" })(date));
  const step = (by: number) => {
    if (view === "week") return (date = addDays(date, by * 7));
    // The 31st of a month before one with 30 days stays in the next month.
    const last = new Date(date.getFullYear(), date.getMonth() + by + 1, 0).getDate();
    date = new Date(date.getFullYear(), date.getMonth() + by, Math.min(date.getDate(), last));
  };
  const shared = $derived({
    all,
    date,
    now,
    setDate: (next: Date) => (date = next),
    time,
    fullDay,
    weekday,
    onEventSelect,
    onDaySelect,
    l,
  });
</script>

<section
  bind:this={ref}
  data-slot="event-calendar"
  aria-label={l.calendar}
  class={cn("@container w-full overflow-hidden rounded-lg border border-line bg-bg text-left", className)}
  {...rest}
>
  <div class="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line p-3">
    <h3 id={`${id}-title`} aria-live="polite" class="mr-auto pl-1 text-body font-semibold text-fg">{title}</h3>
    <div class="flex items-center gap-1">
      <IconButton size="sm" aria-label={`${l.previous}: ${view === "week" ? l.week : l.month}`} onclick={() => step(-1)}>
        <ChevronLeftStrokeIcon aria-hidden="true" />
      </IconButton>
      <Button size="sm" variant="secondary" onclick={() => (date = now)}>
        {l.today}
      </Button>
      <IconButton size="sm" aria-label={`${l.next}: ${view === "week" ? l.week : l.month}`} onclick={() => step(1)}>
        <ChevronRightStrokeIcon aria-hidden="true" />
      </IconButton>
    </div>
    <ToggleGroup type="single" size="sm" aria-label={l.view} value={view} onValueChange={(next) => next && setView(next as CalendarView)}>
      {#each ["month", "week", "list"] as const as item (item)}
        <ToggleGroupItem value={item}>
          {l[item]}
        </ToggleGroupItem>
      {/each}
    </ToggleGroup>
  </div>
  {#if view === "month"}
    <Month {...shared} titleId={`${id}-title`} {weekStartsOn} />
  {/if}
  {#if view === "week"}
    <Week {...shared} {week} {hours} hourLabel={write({ hour: "numeric", hour12 })} />
  {/if}
  {#if view === "list"}
    <List {...shared} days={monthDays(date)} />
  {/if}
</section>
