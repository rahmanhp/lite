<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { LegendItem } from "./chart-parts";

  /** Names of the series; the table says the same, so it is hidden from screen readers. */
  let { items, class: className }: { items: LegendItem[]; class?: string } = $props();
</script>

<ul aria-hidden="true" class={cn("flex flex-wrap gap-x-4 gap-y-1.5 text-caption text-fg-muted", className)}>
  {#each items as item, i}
    <li class="flex min-w-0 items-center gap-1.5">
      <span class={cn("size-2 shrink-0 rounded-sm bg-current", item.tone)}></span>
      <span class="min-w-0 flex-1">
        {item.label}
      </span>
      {#if item.value}
        <span class="pl-2 font-medium text-fg tabular-nums">{item.value}</span>
      {/if}
    </li>
  {/each}
</ul>
