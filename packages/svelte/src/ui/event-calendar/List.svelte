<script lang="ts">
  import { cn } from "@/lib/cn";
  import { dayKey, toneSolid } from "../data-utils";
  import { isOn, type Shared, when } from "./event-calendar";
  import EventChip from "./EventChip.svelte";

  let { days, ...rest }: Shared & { days: Date[] } = $props();

  const { all, now, fullDay, l } = $derived(rest);
  const filled = $derived(days.map((day) => ({ day, own: all.filter((event) => isOn(event, day)) })).filter(({ own }) => own.length > 0));
</script>

{#if filled.length === 0}
  <p class="px-4 py-10 text-center text-small text-fg-muted">{l.none}</p>
{:else}
  <div class="flex flex-col">
    {#each filled as { day, own } (dayKey(day))}
      <div class="border-b border-line p-3 last:border-b-0">
        <h4 class={cn("px-1 pb-2 text-caption font-semibold", dayKey(day) === dayKey(now) ? "text-link" : "text-fg-muted")}>
          {fullDay(day)}
        </h4>
        <ul role="list" class="flex flex-col gap-1">
          {#each own as event (event.id)}
            <li>
              <EventChip {event} shared={rest} class="flex w-full items-start gap-3 bg-transparent p-2 text-fg hover:bg-muted">
                <span aria-hidden="true" class={cn("w-1 shrink-0 self-stretch rounded-full", toneSolid[event.tone ?? "blue"])}></span>
                <span class="flex min-w-0 flex-col">
                  <span class="text-small font-medium">{event.title}</span>
                  <span class="text-caption text-fg-muted">
                    {when(event, rest)}{#if event.detail}
                      {` · ${event.detail}`}
                    {/if}
                  </span>
                </span>
              </EventChip>
            </li>
          {/each}
        </ul>
      </div>
    {/each}
  </div>
{/if}
