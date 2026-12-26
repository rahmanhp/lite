<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** Six dots: hold it to move the row or the card. */
  let { ref = $bindable(null), class: className, ...rest }: WithRef<HTMLButtonAttributes & { "aria-label": string }, "button"> = $props();
</script>

<button
  bind:this={ref}
  type="button"
  class={cn(
    "inline-flex h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm text-fg-muted transition-colors hover:bg-muted hover:text-fg active:cursor-grabbing",
    className,
  )}
  {...rest}
>
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" class="size-4">
    {#each [3.5, 8, 12.5] as y}
      {#each [5.5, 10.5] as x (`${x}-${y}`)}
        <circle cx={x} cy={y} r="1.25"></circle>
      {/each}
    {/each}
  </svg>
</button>
