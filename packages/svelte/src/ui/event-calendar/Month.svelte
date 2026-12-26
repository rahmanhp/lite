<script lang="ts">
  import { cn } from "@/lib/cn";
  import { addDays, dayKey, daysBetween, startOfWeek, toneSolid } from "../data-utils";
  import { fill } from "../input-utils";
  import { isOn, monthDays, type Shared } from "./event-calendar";
  import EventChip from "./EventChip.svelte";
  import List from "./List.svelte";

  let { titleId, weekStartsOn, ...rest }: Shared & { titleId: string; weekStartsOn: 0 | 1 } = $props();

  const { all, date, now, setDate, fullDay, weekday, time, onDaySelect, l } = $derived(rest);
  const first = $derived(startOfWeek(new Date(date.getFullYear(), date.getMonth(), 1), weekStartsOn));
  const days = $derived(monthDays(date));
  const weeks = $derived(Math.ceil((daysBetween(first, days[days.length - 1]) + 1) / 7));
  const count = (n: number) => (n === 0 ? l.none : n === 1 ? l.oneEvent : fill(l.events, { count: n }));
</script>

<table aria-labelledby={titleId} class="w-full table-fixed border-collapse">
  <thead>
    <tr>
      {#each { length: 7 }, i}
        <th scope="col" class="h-8 text-center text-caption font-medium text-fg-muted">{weekday(addDays(first, i))}</th>
      {/each}
    </tr>
  </thead>
  <tbody>
    {#each { length: weeks }, w}
      <tr class="border-t border-line">
        {#each { length: 7 }, d}
          {@const day = addDays(first, w * 7 + d)}
          {@const own = all.filter((event) => isOn(event, day))}
          {@const outside = day.getMonth() !== date.getMonth()}
          {@const isToday = dayKey(day) === dayKey(now)}
          {@const chosen = dayKey(day) === dayKey(date)}
          {@const number = cn(
            "inline-flex size-6 items-center justify-center rounded-full text-caption tabular-nums",
            isToday ? "bg-primary font-semibold text-primary-fg" : outside ? "text-fg-muted" : "text-fg",
          )}
          {@const shown = own.length > 3 ? 2 : 3}
          <td
            aria-current={isToday ? "date" : undefined}
            class={cn("h-14 border-l border-line p-0 align-top first:border-l-0 @min-[40rem]:h-28", outside && "bg-surface")}
          >
            <!-- Narrow: the day is a button with dots, and its events are listed under the month. --><button
              type="button"
              aria-pressed={chosen}
              aria-label={`${fullDay(day)}, ${count(own.length)}`}
              onclick={() => setDate(day)}
              class={cn(
                "flex h-14 w-full cursor-pointer flex-col items-center gap-1 pt-1.5 -outline-offset-2 @min-[40rem]:hidden",
                chosen && "bg-muted",
              )}
            >
              <span class={number}>{day.getDate()}</span>
              <span class="flex h-1.5 gap-0.5">
                {#each own.slice(0, 3) as event (event.id)}
                  <span class={cn("size-1.5 rounded-full", toneSolid[event.tone ?? "blue"])}></span>
                {/each}
              </span>
            </button>
            <div class="hidden h-full flex-col gap-0.5 p-1 @min-[40rem]:flex">
              {#if onDaySelect}
                <button
                  type="button"
                  aria-label={`${fullDay(day)}, ${count(own.length)}`}
                  onclick={() => onDaySelect(dayKey(day))}
                  class={cn(number, "cursor-pointer transition-colors", !isToday && "hover:bg-muted")}
                >
                  {day.getDate()}
                </button>
              {:else}
                <span class={number}>{day.getDate()}</span>
              {/if}
              {#each own.slice(0, shown) as event (event.id)}
                {@const long = event.whole || daysBetween(event.from, event.to) > 0}
                {#if long}
                  <EventChip {event} shared={rest} class="flex h-5 w-full items-center px-1.5" />
                {:else}
                  <EventChip {event} shared={rest} class="flex h-5 w-full items-center gap-1 bg-transparent px-1 text-fg hover:bg-muted">
                    <span aria-hidden="true" class={cn("size-1.5 shrink-0 rounded-full", toneSolid[event.tone ?? "blue"])}></span>
                    <span class="min-w-0 truncate">{event.title}</span>
                    <span class="sr-only">, {time(event.from)}</span>
                  </EventChip>
                {/if}
              {/each}
              {#if own.length > shown}
                <span class="px-1.5 text-caption text-fg-muted">{fill(l.more, { count: own.length - shown })}</span>
              {/if}
            </div>
          </td>
        {/each}
      </tr>
    {/each}
  </tbody>
</table>
<div class="border-t border-line @min-[40rem]:hidden"><List {...rest} days={[date]} /></div>
