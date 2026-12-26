<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { formatDuration, KINDS, LABELS, type RunKind, type RunTimelineProps, ticks } from "./run-timeline";

  /**
   * Every step of a run on one time axis, so the slow ones stand out. The bar shows when a step ran and for how long, and
   * its color and icon say what kind it was. A step that still runs grows with `now`. Rows with details open in place.
   */
  let { ref = $bindable(null), spans, now, labels, class: className, ...rest }: WithRef<RunTimelineProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  let open = $state<string | null>(null);
  const total = $derived(Math.max(1, now ?? 0, ...spans.map((span) => span.end ?? span.start)));
  const at = (ms: number) => `${(ms / total) * 100}%`;
  const kinds = $derived((Object.keys(KINDS) as RunKind[]).filter((kind) => spans.some((span) => (span.kind ?? "tool") === kind)));
  const axis = $derived(ticks(total));
  // Name, track and time; on a small width the name and time sit above the track.
  const grid = "grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 @min-[30rem]:grid-cols-[11rem_1fr_3.5rem]";
  const track = "col-span-2 @min-[30rem]:col-span-1 @min-[30rem]:col-start-2 @min-[30rem]:row-start-1";
</script>

<div
  bind:this={ref}
  data-slot="run-timeline"
  role="group"
  aria-label={l.run}
  class={cn("@container w-full rounded-lg border border-line bg-bg text-left", className)}
  {...rest}
>
  <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-line px-4 py-3 text-caption text-fg-muted">
    {#each kinds as kind (kind)}
      <span class="inline-flex items-center gap-1.5">
        <span aria-hidden="true" class={cn("size-2 rounded-full", KINDS[kind][0])}></span>
        {l.kinds[kind]}
      </span>
    {/each}
    <span class="ml-auto">{l.total} <span class="font-medium text-fg tabular-nums">{formatDuration(total)}</span></span>
  </div>
  <div class="px-2 pb-2">
    <div aria-hidden="true" class={cn(grid, "px-2 pt-2 pb-1")}>
      <span class={cn("relative h-4", track)}>
        {#each axis as ms (ms)}
          <span class="absolute top-0 text-caption-sm text-fg-muted tabular-nums" style:left={at(ms)}>
            {ms === 0 ? "0" : formatDuration(ms)}
          </span>
        {/each}
      </span>
    </div>
    <ul role="list" class="flex flex-col">
      {#each spans as span (span.id)}
        {@const kind = span.kind ?? "tool"}
        {@const [bar, tone, Icon] = KINDS[kind]}
        {@const running = span.end === undefined}
        {@const time = formatDuration((span.end ?? total) - span.start)}
        {@const shown = open === span.id}
        {#snippet row()}
          <span class="flex min-w-0 items-center gap-2" style:padding-left={`${(span.depth ?? 0) * 0.875}rem`}>
            <Icon aria-hidden="true" class={cn("size-4 shrink-0", span.error ? "text-danger" : tone)} />
            <span class="truncate text-small text-fg">{span.name}</span>
            <span class="sr-only">, {l.kinds[kind]}{running ? `, ${l.running}` : ""}{span.error ? `, ${l.failed}` : ""},</span>
          </span>
          <span class={cn("text-right text-caption tabular-nums", span.error ? "text-danger" : "text-fg-muted")}>{time}</span>
          <span aria-hidden="true" class={cn("relative h-5", track)}>
            {#each axis as ms (ms)}
              <span class="absolute -inset-y-1.5 w-px bg-line" style:left={at(ms)}></span>
            {/each}<span
              class="absolute inset-y-1 min-w-1 transition-[left,width] duration-(--duration-slow)"
              style:left={at(span.start)}
              style:width={at((span.end ?? total) - span.start)}
            >
              <span
                class={cn("block size-full origin-left animate-bar-in rounded-sm", span.error ? "bg-danger" : bar, running && "bg-stripes")}
              ></span>
            </span>
          </span>
        {/snippet}
        <li>
          {#if span.details}
            <button
              type="button"
              aria-expanded={shown}
              onclick={() => (open = shown ? null : span.id)}
              class={cn(
                grid,
                "w-full cursor-pointer rounded-md px-2 py-1.5 text-left transition-colors hover:bg-surface focus-visible:-outline-offset-2",
                shown && "bg-surface",
              )}
            >
              {@render row()}
            </button>
          {:else}
            <div class={cn(grid, "px-2 py-1.5")}>
              {@render row()}
            </div>
          {/if}{#if shown}
            <div class="mx-2 mt-1 mb-2 animate-message-in rounded-md bg-surface px-3 py-2.5 text-caption text-fg-muted">
              <Render node={span.details} />
            </div>
          {/if}
        </li>
      {/each}
    </ul>
  </div>
</div>
