<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { readClock, tickClock } from "./clock.svelte";
  import { type CountdownProps, LABELS, SECONDS } from "./countdown";
  import Digits from "./Digits.svelte";

  /**
   * The time left until a moment: a launch, the end of a sale, or a code that runs out. The page from the server shows
   * dashes, because only the browser knows what time it is there.
   */
  let {
    ref = $bindable(null),
    to,
    units = ["days", "hours", "minutes", "seconds"],
    variant = "boxes",
    onEnd,
    labels,
    class: className,
    ...others
  }: WithRef<CountdownProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  let mounted = $state(false);
  onMount(() => {
    mounted = true;
  });
  const time = $derived(mounted ? readClock() : null);
  const left = $derived(time === null ? null : Math.max(0, Math.ceil((new Date(to).getTime() - time) / 1000)));
  const ended = $derived(left === 0);
  // A new moment counts from now, not from the last tick.
  $effect(() => {
    void to;
    untrack(tickClock);
  });
  $effect(() => {
    if (ended) untrack(() => onEnd?.());
  });
  const parts = $derived(
    units.map((unit, i) => {
      // What the units before this one left over.
      const rest = units.slice(0, i).reduce((sum, bigger) => sum % SECONDS[bigger], left ?? 0);
      const value = Math.floor(rest / SECONDS[unit]);
      return { unit, value, name: l[unit][value === 1 ? 0 : 1], text: left === null ? "--" : String(value).padStart(2, "0") };
    }),
  );
</script>

<div bind:this={ref} data-slot="countdown" role="timer" data-ended={ended || undefined} class={cn("inline-flex", className)} {...others}>
  <span class="sr-only">{left === null ? "" : ended ? l.ended : parts.map((part) => `${part.value} ${part.name}`).join(" ")}</span>
  <span aria-hidden="true" class={cn("inline-flex tabular-nums", variant === "boxes" && "gap-2 sm:gap-3")}>
    {#each parts as part, i (part.unit)}
      {#if variant === "boxes"}
        <span class="flex min-w-16 flex-col items-center gap-1 rounded-lg border border-line bg-bg px-2 py-3 sm:min-w-20">
          <span class="flex overflow-hidden text-h2 text-fg">
            <Digits text={part.text} />
          </span>
          <span class="text-caption text-fg-muted">{part.name}</span>
        </span>
      {:else}
        <span class="flex">
          {#if i > 0}
            <span>:</span>
          {/if}
          <span class="flex overflow-hidden">
            <Digits text={part.text} />
          </span>
        </span>
      {/if}
    {/each}
  </span>
</div>
