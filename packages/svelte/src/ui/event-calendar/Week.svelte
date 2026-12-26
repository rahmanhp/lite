<script lang="ts">
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import { css } from "@/lib/css";
  import { addDays, dayKey, daysBetween } from "../data-utils";
  import { isOn, lanes, type Placed, ROW, type Shared, when } from "./event-calendar";
  import EventChip from "./EventChip.svelte";

  let { week, hours, hourLabel, ...rest }: Shared & { week: Date; hours: [number, number]; hourLabel: (date: Date) => string } = $props();

  const { all, now, weekday, fullDay, l } = $derived(rest);
  const [open, close] = $derived(hours);
  let box = $state<HTMLDivElement | null>(null);
  const days = $derived(Array.from({ length: 7 }, (_, i) => addDays(week, i)));
  const isLong = (event: Placed) => event.whole || daysBetween(event.from, event.to) > 0;
  const long = $derived(all.filter((event) => isLong(event) && days.some((day) => isOn(event, day))));
  const height = $derived((close - open) * ROW);
  const at = (date: Date) => Math.min(height, Math.max(0, (date.getHours() + date.getMinutes() / 60 - open) * ROW));
  // On a narrow width the week scrolls: start at the chosen day.
  $effect(() => {
    void [week.getTime()];
    return untrack(() => {
      const el = box;
      const day = el?.querySelector<HTMLElement>("[data-chosen]");
      if (el && day) el.scrollLeft = day.offsetLeft - 48;
    });
  });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div bind:this={box} role="region" aria-label={l.week} tabindex={0} class="relative max-h-130 overflow-auto -outline-offset-2">
  <div class="grid min-w-160 grid-cols-[3rem_repeat(7,minmax(0,1fr))]">
    <div class="sticky top-0 left-0 z-30 border-b border-line bg-bg"></div>
    {#each days as day (dayKey(day))}
      {@const isToday = dayKey(day) === dayKey(now)}
      <div
        data-chosen={dayKey(day) === dayKey(rest.date) ? "" : undefined}
        class="sticky top-0 z-20 flex min-h-12 flex-col gap-1 border-b border-l border-line bg-bg p-1"
      >
        <h4 class="flex items-center justify-center gap-1.5 py-1 text-caption font-medium text-fg-muted">
          <span class="sr-only">{fullDay(day)}</span>
          <span aria-hidden="true">{weekday(day)}</span>
          <span
            aria-hidden="true"
            class={cn(
              "inline-flex size-6 items-center justify-center rounded-full tabular-nums",
              isToday ? "bg-primary font-semibold text-primary-fg" : "text-fg",
            )}
          >
            {day.getDate()}
          </span>
        </h4>
        {#each long.filter((event) => isOn(event, day)) as event (event.id)}
          <EventChip {event} shared={rest} class="flex h-5 w-full items-center px-1.5" />
        {/each}
      </div>
    {/each}
    <div aria-hidden="true" class="sticky left-0 z-10 bg-bg" style:height={`${height}px`}>
      {#each { length: close - open - 1 }, i}
        <span class="absolute right-1.5 -translate-y-1/2 text-caption-sm text-fg-muted tabular-nums" style:top={`${(i + 1) * ROW}px`}>
          {hourLabel(new Date(2026, 0, 1, open + i + 1))}
        </span>
      {/each}
    </div>
    {#each days as day (dayKey(day))}
      <div
        class="relative border-l border-line"
        style:height={`${height}px`}
        style:background-image="linear-gradient(to bottom, var(--color-line) 1px, transparent 1px)"
        style:background-size={`100% ${ROW}px`}
        style:background-position="0 -1px"
      >
        {#each lanes(all.filter((event) => !isLong(event) && isOn(event, day) && at(event.to) > at(event.from))) as { event, lane, of } (event.id)}
          <EventChip
            {event}
            shared={rest}
            class="absolute flex flex-col overflow-hidden border border-bg px-1.5 py-0.5"
            style={css({
              top: `${at(event.from)}px`,
              height: `${Math.max(22, at(event.to) - at(event.from))}px`,
              left: `${(lane / of) * 100}%`,
              width: `${100 / of}%`,
            })}
          >
            <span class="truncate font-medium">{event.title}</span>
            {#if at(event.to) - at(event.from) >= 40}
              <span aria-hidden="true" class="truncate">{rest.time(event.from)}</span>
            {/if}
            <span class="sr-only">, {when(event, rest)}</span>
          </EventChip>
        {/each}
      </div>
    {/each}
  </div>
</div>
