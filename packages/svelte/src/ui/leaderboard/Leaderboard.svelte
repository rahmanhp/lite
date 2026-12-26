<script lang="ts">
  import { CaretDownSolidIcon, CaretUpSolidIcon, MinusStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { fill } from "../input-utils";
  import { PersonAvatar } from "../people-picker";
  import { RollingNumber } from "../rolling-number";
  import { LABELS, type LeaderboardProps, MEDALS } from "./leaderboard";

  /** People or teams by score, with their place and how it changed. */
  let {
    ref = $bindable(null),
    entries,
    unit,
    bars = false,
    renderEnd,
    labels,
    class: className,
    ...rest
  }: WithRef<LeaderboardProps, "ol"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const sorted = $derived([...entries].sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0) || b.score - a.score));
  const best = $derived(Math.max(1, ...sorted.map((entry) => entry.score)));
</script>

<ol bind:this={ref} data-slot="leaderboard" role="list" class={cn("flex w-full flex-col gap-1 text-left", className)} {...rest}>
  {#each sorted as entry (entry.id)}
    {@const rank = entry.rank ?? sorted.findIndex((other) => other.score === entry.score) + 1}
    {@const { change } = entry}
    <li class={cn("flex min-h-13 items-center gap-3 rounded-md px-3 py-2", entry.you && "bg-primary-subtle")}>
      <span
        class={cn(
          "flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full text-caption font-semibold tabular-nums",
          MEDALS[rank - 1] ?? "text-fg-muted",
        )}
      >
        <span class="sr-only">{fill(l.rank, { rank })}</span>
        <span aria-hidden="true">{rank}</span>
      </span>
      <PersonAvatar person={entry} class={cn("size-8 text-caption font-semibold", entry.you && "bg-bg")} />
      <span class="flex min-w-0 flex-1 flex-col">
        <span class="flex min-w-0 items-baseline gap-1.5 text-small font-medium text-fg">
          <span class="truncate">{entry.name}</span>
          {#if entry.you}
            <span class="shrink-0 text-caption font-semibold text-link">{l.you}</span>
          {/if}
        </span>
        {#if entry.detail}
          <span class="truncate text-caption text-fg-muted">{entry.detail}</span>
        {/if}
        {#if bars}
          <span aria-hidden="true" class={cn("mt-1.5 h-1.5 overflow-hidden rounded-full", entry.you ? "bg-bg" : "bg-muted")}>
            <span
              class="block h-full animate-grow-x rounded-full bg-primary transition-[width] duration-(--duration-slowest)"
              style:width={`${(entry.score / best) * 100}%`}
            ></span>
          </span>
        {/if}
      </span>
      <span class="shrink-0 text-right text-small font-semibold text-fg">
        <RollingNumber value={entry.score} />{#if unit}
          <span class="text-caption font-regular text-fg-muted">{" "}{unit}</span>
        {/if}
      </span>
      {#if renderEnd}
        {@render renderEnd(entry)}
      {:else if change !== undefined}
        <span
          class={cn(
            "flex w-8 shrink-0 items-center justify-end gap-0.5 text-caption font-medium tabular-nums",
            change > 0 ? "text-success" : change < 0 ? "text-danger" : "text-fg-muted",
          )}
        >
          {#if change > 0}
            <CaretUpSolidIcon aria-hidden="true" class="size-3" />
          {:else if change < 0}
            <CaretDownSolidIcon aria-hidden="true" class="size-3" />
          {:else}
            <MinusStrokeIcon aria-hidden="true" class="size-3" />
          {/if}
          {#if change !== 0}
            <span aria-hidden="true">{Math.abs(change)}</span>
          {/if}
          <span class="sr-only">{change === 0 ? l.same : fill(change > 0 ? l.up : l.down, { count: Math.abs(change) })}</span>
        </span>
      {/if}
    </li>
  {/each}
</ol>
