<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { type FilterChipsProps, LABELS } from "./filter-chips";

  /** A row of filters over a list. Each chip is on or off, or opens a menu with several values. */
  let {
    ref = $bindable(null),
    onClear,
    scroll = false,
    labels,
    class: className,
    children,
    ...rest
  }: WithRef<FilterChipsProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
</script>

<div
  bind:this={ref}
  role="group"
  data-slot="filter-chips"
  class={cn(
    "flex w-full items-center gap-2",
    // Room for the focus ring, which a scrolling box would cut off.
    scroll ? "-m-1 overflow-x-auto p-1 [scrollbar-width:none]" : "flex-wrap",
    className,
  )}
  {...rest}
>
  {@render children?.()}
  {#if onClear}
    <button
      type="button"
      onclick={onClear}
      class="h-8 shrink-0 animate-fade-in cursor-pointer rounded-full px-2 text-small font-medium text-link hover:underline"
    >
      {l.clear}
    </button>
  {/if}
</div>
