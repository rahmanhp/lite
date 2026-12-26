<script lang="ts">
  import { cn } from "@/lib/cn";
  import { type ChartAxesProps, MAX_ACROSS, THIN } from "./chart-parts";

  /** Numbers on the left and labels underneath. Long rows of labels show every second, third… one. */
  let { ticks, tickFormat, across, height, thin = false, children }: ChartAxesProps = $props();

  const every = $derived(Math.ceil(across.length / MAX_ACROSS));
  const room = $derived((100 / Math.max(across.length, 1)) * every);
  const shown = $derived(across.filter((_, i) => i % every === 0));
  const longest = $derived(Math.max(0, ...shown.map((label) => label.text.length)));
  const { hide, grow } = $derived(THIN.find(({ upTo }) => !thin || shown.length * (longest * 6.2 + 10) <= upTo) ?? THIN[0]);
</script>

<div class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 pt-1.5 text-caption text-fg-muted">
  <div aria-hidden="true" class="flex flex-col-reverse justify-between text-right tabular-nums" style:height={`${height}px`}>
    {#each ticks as tick (tick)}
      <span class="flex h-0 items-center justify-end">
        {tickFormat(tick)}
      </span>
    {/each}
  </div>
  <div class="relative" style:height={`${height}px`}>{@render children?.()}</div>
  <div aria-hidden="true" class="relative col-start-2 h-4 @container">
    {#each shown as label, i}
      <span
        class={cn("absolute max-w-(--room) truncate text-center", i % 2 === 1 ? hide : grow)}
        style:--room={`${room}%`}
        style:left={`${label.at}%`}
        style:translate={label.at < 3 ? undefined : label.at > 97 ? "-100%" : "-50%"}
      >
        {label.text}
      </span>
    {/each}
  </div>
</div>
